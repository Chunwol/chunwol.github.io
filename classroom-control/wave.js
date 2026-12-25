// 점 물결 배경. 포트폴리오 사이트(chwl-portfolio)의 WaveBackground를 옮긴 것이다.
"use strict";
const canvas = document.querySelector('[data-wave]');
const gl = canvas?.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: 'low-power' });
if (canvas && gl) {
    const intensity = Number(canvas.dataset.intensity ?? 1);
    // 움직임을 줄이라는 설정이거나 그리는 속도가 느린 PC면 물결을 세워 두고 스크롤할 때만 다시 그린다.
    let reduced = matchMedia('(prefers-reduced-motion: reduce)').matches, frames = 0, held = 8;
    const small = innerWidth < 700;
    const VS = `
      attribute vec2 a_xz;
      uniform mat4 u_vp;
      uniform float u_time;
      uniform vec2 u_mouse;
      uniform float u_mouseAmp;
      uniform float u_energy;
      uniform vec3 u_rip[4];
      uniform float u_size;
      varying float v_h;
      varying float v_x;
      varying float v_far;
      void main() {
        float x = a_xz.x;
        float z = a_xz.y;
        float t = u_time;
        float h = sin(x * 0.14 + t * 0.45) * 2.0 + sin(z * 0.17 - t * 0.38) * 1.7;
        h *= 1.0 + u_energy * 0.6;
        float d = length(vec2(x, z) - u_mouse);
        h += u_mouseAmp * sin(d * 0.8 - t * 3.0) * 2.6 * exp(-d * 0.18);
        for (int i = 0; i < 4; i++) {
          float age = t - u_rip[i].z;
          if (age > 0.0 && age < 6.0) {
            float dr = length(vec2(x, z) - u_rip[i].xy);
            float front = dr - age * 9.0;
            h += sin(front * 0.8) * 3.2 * exp(-abs(front) * 0.3) * (1.0 - age / 6.0);
          }
        }
        v_h = h;
        v_x = x;
        gl_Position = u_vp * vec4(x, h, z, 1.0);
        v_far = clamp(gl_Position.w / 95.0, 0.0, 1.0);
        gl_PointSize = clamp(u_size * (1.0 + h * 0.06) * 30.0 / gl_Position.w, 1.0, u_size * 2.2);
      }`;
    const palette = `
      precision mediump float;
      varying float v_h;
      varying float v_x;
      varying float v_far;
      uniform float u_alpha;
      vec3 tint() {
        float k = clamp(v_h * 0.14 + 0.5, 0.0, 1.0);
        vec3 deep = vec3(0.31, 0.27, 0.90);
        vec3 crest = vec3(0.06, 0.60, 0.88);
        return mix(deep, crest, smoothstep(0.15, 0.9, k));
      }`;
    const FS_LINE = `${palette}
      void main() {
        float a = (1.0 - v_far * 0.78) * u_alpha;
        gl_FragColor = vec4(tint() * a, a);
      }`;
    const FS_POINT = `${palette}
      void main() {
        float r = length(gl_PointCoord - 0.5) * 2.0;
        if (r > 1.0) discard;
        float a = (1.0 - r * r) * (1.0 - v_far * 0.78) * u_alpha;
        gl_FragColor = vec4(tint() * a, a);
      }`;
    const compile = (type, src) => {
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
            throw new Error(gl.getShaderInfoLog(s) ?? 'shader');
        return s;
    };
    const link = (fs) => {
        const p = gl.createProgram();
        gl.attachShader(p, compile(gl.VERTEX_SHADER, VS));
        gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs));
        gl.bindAttribLocation(p, 0, 'a_xz');
        gl.linkProgram(p);
        if (!gl.getProgramParameter(p, gl.LINK_STATUS))
            throw new Error(gl.getProgramInfoLog(p) ?? 'link');
        return p;
    };
    try {
        const pointProg = link(FS_POINT);
        const lineProg = link(FS_LINE);
        // 격자: x -52..52, z 12..-92
        const cols = small ? 56 : 110;
        const rows = small ? 38 : 70;
        const xs = 104;
        const zs = 76;
        const verts = new Float32Array(cols * rows * 2);
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                const i = (r * cols + c) * 2;
                verts[i] = -xs / 2 + (c / (cols - 1)) * xs;
                verts[i + 1] = 10 - (r / (rows - 1)) * zs;
            }
        }
        const vbo = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
        gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.clearColor(0, 0, 0, 0);
        const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
        const norm = (a) => {
            const l = Math.hypot(a[0], a[1], a[2]) || 1;
            return [a[0] / l, a[1] / l, a[2] / l];
        };
        const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
        const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
        const FOV = (58 * Math.PI) / 180;
        const perspective = (aspect, near, far) => {
            const f = 1 / Math.tan(FOV / 2);
            const nf = 1 / (near - far);
            return [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0];
        };
        const lookAt = (eye, target) => {
            const z = norm(sub(eye, target));
            const x = norm(cross([0, 1, 0], z));
            const y = cross(z, x);
            return {
                m: [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1],
                x,
                y,
                z,
            };
        };
        const mul = (a, b) => {
            const o = new Array(16).fill(0);
            for (let c = 0; c < 4; c++)
                for (let r = 0; r < 4; r++)
                    for (let k = 0; k < 4; k++)
                        o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k];
            return o;
        };
        const loc = (p, n) => gl.getUniformLocation(p, n);
        const uniforms = [pointProg, lineProg].map((p) => ({
            p,
            vp: loc(p, 'u_vp'),
            time: loc(p, 'u_time'),
            mouse: loc(p, 'u_mouse'),
            mouseAmp: loc(p, 'u_mouseAmp'),
            energy: loc(p, 'u_energy'),
            rip: loc(p, 'u_rip'),
            size: loc(p, 'u_size'),
            alpha: loc(p, 'u_alpha'),
        }));
        let width = 0;
        let height = 0;
        let dpr = 1;
        const resize = () => {
            dpr = Math.min(1.5, window.devicePixelRatio || 1);
            width = innerWidth;
            height = innerHeight;
            canvas.width = Math.round(width * dpr);
            canvas.height = Math.round(height * dpr);
            gl.viewport(0, 0, canvas.width, canvas.height);
            request();
        };
        // 입력 상태
        let pointerX = 0;
        let pointerY = 0;
        let pointerSeen = false;
        let amp = 0;
        let energy = 0;
        let lastScroll = scrollY;
        const ripples = [0, 0, -100, 0, 0, -100, 0, 0, -100, 0, 0, -100];
        let ripIndex = 0;
        let mouseWorld = [0, -20];
        let camX = 0;
        const scrollProgress = () => {
            const max = document.documentElement.scrollHeight - innerHeight;
            return max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
        };
        const camera = (aspect) => {
            const p = scrollProgress();
            const eye = [camX * 5, 12 + p * 5, 14 - p * 6];
            const target = [Math.sin(p * 4) * 8, -6, -22];
            const view = lookAt(eye, target);
            return { eye, view, vp: mul(perspective(aspect, 0.5, 220), view.m) };
        };
        // 화면 좌표를 y=0 평면의 월드 좌표로 바꾼다.
        const toWorld = (cam, aspect) => {
            const nx = (pointerX / width) * 2 - 1;
            const ny = 1 - (pointerY / height) * 2;
            const t = Math.tan(FOV / 2);
            const f = [-cam.view.z[0], -cam.view.z[1], -cam.view.z[2]];
            const dir = norm([
                f[0] + cam.view.x[0] * nx * t * aspect + cam.view.y[0] * ny * t,
                f[1] + cam.view.x[1] * nx * t * aspect + cam.view.y[1] * ny * t,
                f[2] + cam.view.x[2] * nx * t * aspect + cam.view.y[2] * ny * t,
            ]);
            if (dir[1] >= -0.01)
                return null;
            const k = -cam.eye[1] / dir[1];
            return [cam.eye[0] + dir[0] * k, cam.eye[2] + dir[2] * k];
        };
        const start = performance.now();
        let raf = 0;
        let visible = true;
        let lastFrame = 0;
        const frame = (now) => {
            raf = 0;
            if (!visible)
                return;
            const time = reduced ? held : (now - start) / 1000;
            canvas.style.setProperty('--wave-o', String(Math.max(0.68, 1 - scrollY / (innerHeight * 2.6))));
            const aspect = width / height;
            const cam = camera(aspect);
            if (!reduced) {
                const dy = scrollY - lastScroll;
                lastScroll = scrollY;
                energy = Math.min(1.6, energy * 0.94 + Math.abs(dy) * 0.004);
                const target = pointerSeen ? 1 : 0;
                amp += (target - amp) * 0.08;
                const world = pointerSeen ? toWorld(cam, aspect) : null;
                if (world) {
                    mouseWorld[0] += (world[0] - mouseWorld[0]) * 0.25;
                    mouseWorld[1] += (world[1] - mouseWorld[1]) * 0.25;
                }
            }
            gl.clear(gl.COLOR_BUFFER_BIT);
            const bindUniforms = (u, alpha, size) => {
                gl.useProgram(u.p);
                gl.uniformMatrix4fv(u.vp, false, cam.vp);
                gl.uniform1f(u.time, time);
                gl.uniform2f(u.mouse, mouseWorld[0], mouseWorld[1]);
                gl.uniform1f(u.mouseAmp, reduced ? 0 : amp);
                gl.uniform1f(u.energy, reduced ? 0 : energy);
                gl.uniform3fv(u.rip, ripples);
                gl.uniform1f(u.size, size * dpr);
                gl.uniform1f(u.alpha, alpha * intensity);
            };
            // Flowing 3D ribbon lines across undulating rows
            bindUniforms(uniforms[1], small ? 0.22 : 0.24, 1);
            const rowStride = small ? 2 : 3;
            for (let r = 0; r < rows; r += rowStride) {
                gl.drawArrays(gl.LINE_STRIP, r * cols, cols);
            }
            // Luminous 3D wave dots
            bindUniforms(uniforms[0], small ? 0.50 : 0.62, small ? 2.3 : 2.7);
            gl.drawArrays(gl.POINTS, 0, cols * rows);
            // 처음 4장은 준비 시간으로 본다. 그 뒤 6장이 평균 100ms, 30장이 평균 45ms를 넘으면 세운다.
            if (++frames === 4)
                lastFrame = now;
            if ((frames === 10 && now - lastFrame > 600) || (frames === 34 && now - lastFrame > 1350)) {
                held = time;
                ripples.fill(-100);
                reduced = true;
            }
            if (!reduced)
                raf = requestAnimationFrame(frame);
        };
        const request = () => {
            if (!raf && visible)
                raf = requestAnimationFrame(frame);
        };
        addEventListener('pointermove', (e) => {
            pointerX = e.clientX;
            pointerY = e.clientY;
            pointerSeen = true;
            camX += ((e.clientX / innerWidth) * 2 - 1 - camX) * 0.05;
            if (reduced)
                return;
        }, { passive: true });
        document.documentElement.addEventListener('pointerleave', () => {
            pointerSeen = false;
        });
        addEventListener('pointerdown', (e) => {
            if (reduced)
                return;
            const target = e.target instanceof Element ? e.target : null;
            if (target?.closest('a, button, input, textarea, summary, [role="dialog"]'))
                return;
            ripple(e.clientX, e.clientY);
        }, { passive: true });
        const ripple = (x, y) => {
            pointerX = x;
            pointerY = y;
            const cam = camera(width / height);
            const world = toWorld(cam, width / height);
            if (!world)
                return;
            const now = (performance.now() - start) / 1000;
            ripples[ripIndex * 3] = world[0];
            ripples[ripIndex * 3 + 1] = world[1];
            ripples[ripIndex * 3 + 2] = now;
            ripIndex = (ripIndex + 1) % 4;
        };
        // 첫 화면의 강의실을 켜고 끌 때 그 자리에서 물결이 퍼진다.
        if (!reduced)
            window.ripple = ripple;
        addEventListener('resize', resize);
        document.addEventListener('visibilitychange', () => {
            visible = !document.hidden;
            if (visible)
                request();
        });
        addEventListener('scroll', request, { passive: true });
        resize();
        canvas.classList.add('is-ready');
    }
    catch {
        canvas.remove();
    }
}
