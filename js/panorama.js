const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;

const sky = document.getElementById("sky"), gl = sky.getContext("webgl", { alpha: true, antialias: false });
const mul = (a, b) => { const o = []; for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
const rad = d => d * Math.PI / 180;
const rx = d => { const c = Math.cos(rad(d)), s = Math.sin(rad(d)); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; };
const ry = d => { const c = Math.cos(rad(d)), s = Math.sin(rad(d)); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; };
const lens = shape => { const f = 1 / Math.tan(rad(37.5)), n = .05, z = 10; return [f / shape, 0, 0, 0, 0, f, 0, 0, 0, 0, (z + n) / (n - z), -1, 0, 0, 2 * z * n / (n - z), 0]; };
let ready = 0, spin;
if (gl) {
    const part = (type, text) => { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); return s; }, prog = gl.createProgram();
    gl.attachShader(prog, part(gl.VERTEX_SHADER, "attribute vec2 p;uniform mat4 m;varying vec2 v;void main(){v=p*.5+.5;gl_Position=m*vec4(p,1.,1.);}"));
    gl.attachShader(prog, part(gl.FRAGMENT_SHADER, "precision mediump float;uniform sampler2D t;varying vec2 v;void main(){vec2 u=clamp(v,.002,.998);vec4 c=vec4(0.);for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)c+=texture2D(t,clamp(u+vec2(float(x),float(y))*.0028,.001,.999));gl_FragColor=vec4(c.rgb/9.,1.);}"));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(gl.getAttribLocation(prog, "p"));
    gl.vertexAttribPointer(gl.getAttribLocation(prog, "p"), 2, gl.FLOAT, false, 0, 0);
    const at = gl.getUniformLocation(prog, "m"), sides = [0, 1, 2, 3, 4, 5].map(i => {
        const t = gl.createTexture(), img = new Image();
        img.onload = () => {
            gl.bindTexture(gl.TEXTURE_2D, t);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            if (++ready === 6) { sky.style.backgroundImage = "none"; spin(); }
        };
        img.src = `img/panorama/${i}.jpg`;
        return t;
    });
    const turns = [ry(0), ry(90), ry(180), ry(270), rx(90), rx(270)];
    spin = () => {
        const h = Math.min(720, innerHeight), w = Math.max(1, Math.round(h * innerWidth / Math.max(1, innerHeight)));
        if (sky.width !== w || sky.height !== h) { sky.width = w; sky.height = h; }
        gl.viewport(0, 0, w, h);
        const view = mul(lens(w / h), mul(rx(188), ry(-(36 + (calm ? 0 : performance.now() / 1000 * 1.5)))));
        sides.forEach((t, i) => { gl.bindTexture(gl.TEXTURE_2D, t); gl.uniformMatrix4fv(at, false, mul(view, turns[i])); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); });
    };
}
const tick = () => {
    if (ready === 6 && !calm) spin();
    requestAnimationFrame(tick);
};
tick();
addEventListener("resize", () => ready === 6 && spin());
