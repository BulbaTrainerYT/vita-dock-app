// Anime4K v4 3D x2 CNN (US), MIT License.
// Copyright (c) 2019-2021 bloc97
// Adapted from Anime4K_3DGraphics_Upscale_x2_US.glsl. The conv weights are theirs.
// https://github.com/bloc97/Anime4K

const CONV = [
  "#version 300 es\nprecision highp float;\nprecision highp sampler2D;\nuniform sampler2D uIn;\nout vec4 frag;\nvec4 tap(vec2 off) {\n  ivec2 s = textureSize(uIn, 0);\n  ivec2 p = clamp(ivec2(gl_FragCoord.xy) + ivec2(off), ivec2(0), s - 1);\n  return texelFetch(uIn, p, 0);\n}\n#define go_0(x_off, y_off) (tap(vec2(x_off, y_off)))\nvec4 hook() {\n    vec4 result = mat4(0.020295616, 0.26657984, -0.28531083, 0.041052748, 0.11729335, 0.4042445, -0.5860672, 0.098661005, 0.07756054, 0.32493782, -0.38677853, 0.029859459, 0.0, 0.0, 0.0, 0.0) * go_0(-1.0, -1.0);\n    result += mat4(-0.28257942, 0.46859467, 0.07703674, -0.05280326, -0.46674755, 0.6592401, 0.28513643, -0.059969574, -0.37685588, 0.54568315, 0.1845521, -0.002367634, 0.0, 0.0, 0.0, 0.0) * go_0(-1.0, 0.0);\n    result += mat4(-0.14898707, -0.088150576, -0.09723321, 0.48359355, -0.27636692, -0.09316871, -0.15453896, 0.68637407, -0.19012338, -0.13310172, -0.13367014, 0.61284137, 0.0, 0.0, 0.0, 0.0) * go_0(-1.0, 1.0);\n    result += mat4(0.36225644, 0.14732021, -0.17000826, -0.039856624, 0.50175637, 0.11733988, -0.080232985, -0.059622094, 0.3199943, 0.14199091, -0.08377198, -0.058804136, 0.0, 0.0, 0.0, 0.0) * go_0(0.0, -1.0);\n    result += mat4(0.42444956, -0.7508643, 0.77660984, -0.5920436, 0.6205736, -1.1258985, 0.91925675, -0.854362, 0.5576168, -0.84702957, 0.6147012, -0.7004013, 0.0, 0.0, 0.0, 0.0) * go_0(0.0, 0.0);\n    result += mat4(0.047896724, -0.018435799, -0.07901341, 0.14234425, 0.12161554, -0.03132901, -0.049536135, 0.16390118, 0.054683182, -0.054823015, -0.019946543, 0.058345634, 0.0, 0.0, 0.0, 0.0) * go_0(0.0, 1.0);\n    result += mat4(-0.60845935, -0.0062592463, 0.17769416, 0.00643066, -0.8315386, 0.010405371, 0.227901, 0.054893702, -0.63039875, -0.02128892, 0.20843753, 0.054094747, 0.0, 0.0, 0.0, 0.0) * go_0(1.0, -1.0);\n    result += mat4(0.24499738, -0.11924165, -0.16513842, -0.012650152, 0.21676576, -0.14322694, -0.08526706, -0.0122355, 0.26050088, -0.115822464, -0.11147918, -0.018665116, 0.0, 0.0, 0.0, 0.0) * go_0(1.0, 0.0);\n    result += mat4(-0.06054074, 0.094478205, -0.23038268, 0.008782032, -0.028404612, 0.22320247, -0.4821615, -0.0055871494, -0.047503285, 0.15098651, -0.26161456, 0.029869653, 0.0, 0.0, 0.0, 0.0) * go_0(1.0, 1.0);\n    result += vec4(0.0033260486, 0.0027453774, 0.002706769, -0.0022023292);\n    return result;\n}\nvoid main() { frag = hook(); }\n",
  "#version 300 es\nprecision highp float;\nprecision highp sampler2D;\nuniform sampler2D uIn;\nout vec4 frag;\nvec4 tap(vec2 off) {\n  ivec2 s = textureSize(uIn, 0);\n  ivec2 p = clamp(ivec2(gl_FragCoord.xy) + ivec2(off), ivec2(0), s - 1);\n  return texelFetch(uIn, p, 0);\n}\n#define go_0(x_off, y_off) (max((tap(vec2(x_off, y_off))), 0.0))\n#define go_1(x_off, y_off) (max(-(tap(vec2(x_off, y_off))), 0.0))\nvec4 hook() {\n    vec4 result = mat4(-0.26565167, 0.03297807, 0.08926044, 0.029984077, -0.20809028, 0.00351991, 0.15452495, 0.09963063, -0.13773972, 0.01029457, 0.045066427, 0.1247363, -0.12714206, 0.010659472, -0.06463583, -0.0154152885) * go_0(-1.0, -1.0);\n    result += mat4(0.0030874603, -0.04652791, -0.23016497, -0.46789864, 0.16454394, -0.12389561, -0.026154622, -0.008619661, -0.10648254, -0.10581639, 0.038306713, -0.038339432, 0.09716571, -0.037978917, -0.075691506, -0.0712344) * go_0(-1.0, 0.0);\n    result += mat4(-0.22059305, 0.18160829, 0.027175324, -0.09482166, -0.07888123, 0.12431242, 0.02432025, -0.121108614, -0.0720631, -0.0138989305, -0.02100737, -0.027440425, -0.06610268, 0.115165174, 0.02048676, -0.0409675) * go_0(-1.0, 1.0);\n    result += mat4(-0.043652806, 0.0134993605, 0.0030924282, -0.03314738, 0.27716368, 0.05542831, -0.28217152, -0.017624432, -0.11218036, 0.009025405, -0.13453043, -0.05897923, 0.32378325, -0.0070016393, -0.04415195, 0.10701437) * go_0(0.0, -1.0);\n    result += mat4(-0.23568924, 0.028462708, 0.11686719, 0.025355088, -0.088295944, 0.033592343, 0.22703041, 0.45683298, -0.0860751, -0.17487867, -0.048110463, 0.0030137985, -0.031168368, 0.075628504, 0.24791549, 0.13066974) * go_0(0.0, 0.0);\n    result += mat4(0.04647855, -0.42392284, -0.19600202, -0.07964123, 0.059082046, -0.16060755, -0.12607971, 0.011384242, 0.021775302, -0.10103477, -0.09646511, -0.0333935, 0.017039102, -0.14098461, -0.0981411, -0.0023695084) * go_0(0.0, 1.0);\n    result += mat4(-0.016526148, -0.0006880693, 0.030872462, -0.018204063, -0.025757499, -0.01037187, 0.21834393, 0.09965417, -0.057800297, -0.029975737, -0.00684766, 0.05800057, 0.1683585, -0.057496388, 0.7087625, 0.2665085) * go_0(1.0, -1.0);\n    result += mat4(0.059480842, -0.05298332, -0.06537449, -0.06439374, 0.09735456, -0.19591855, -0.42987427, -0.012228564, 0.03898561, -0.22284365, -0.24668825, -0.06651606, -0.087776355, 0.3200755, -0.050433923, -0.100411855) * go_0(1.0, 0.0);\n    result += mat4(-0.053572096, 0.16021295, 0.071161, -0.06335539, 0.015909042, 0.20072727, 0.08304887, 0.05335472, -0.03467755, -0.02854195, 0.044690188, 0.0045897495, -0.02924389, 0.16038977, 0.06578487, 0.027916174) * go_0(1.0, 1.0);\n    result += mat4(0.11840388, -0.011793132, -0.004042257, -0.116042845, 0.17388786, -0.031351876, -0.1152781, -0.13333467, 0.2354002, -0.045496088, -0.16311322, -0.06960798, 0.11317423, 0.005508318, 0.15634489, 0.061211936) * go_1(-1.0, -1.0);\n    result += mat4(0.009622364, 0.03682801, 0.20317583, 0.41673073, 0.00662247, 0.11070694, -0.020392824, 0.13875432, 0.036129113, 0.073727116, -0.114370294, 0.042431634, -0.0446233, 0.0734258, 0.09814352, 0.09335129) * go_1(-1.0, 0.0);\n    result += mat4(0.057668976, -0.21368256, -0.029979514, 0.039450984, 0.16685131, -0.15085255, -0.042412136, 0.15757313, 0.110782996, -0.07277766, -0.035268076, 0.06094599, 0.088834405, -0.07145625, 0.0009840949, 0.04932651) * go_1(-1.0, 1.0);\n    result += mat4(-0.00010679438, 0.0036139274, -0.001123274, -0.10001404, -0.035231482, -0.008196208, 0.24442215, 0.13503289, -0.082656465, -0.061868448, -0.34716147, -0.22398905, -0.00626325, 0.063109376, 0.10340223, 0.030913284) * go_1(0.0, -1.0);\n    result += mat4(-0.11526892, -0.01739956, -0.1781953, -0.27035302, 0.13689406, -0.04320452, -0.19705579, -0.16808036, -0.20343314, -0.13549826, -0.08057608, -0.16109829, 0.16905797, 0.00077912246, -0.14143418, 2.5004636e-05) * go_1(0.0, 0.0);\n    result += mat4(-0.110721245, 0.33579257, 0.14410733, -0.06675498, 0.002022071, 0.18419205, 0.09936456, 0.07311257, 0.0064584822, -0.031634383, 0.095907465, 0.031282485, 0.0051860735, 0.25176755, 0.089756206, 0.052209254) * go_1(0.0, 1.0);\n    result += mat4(-0.06346731, 0.009824449, -0.02733463, -0.06341941, 0.17385058, 0.0067438814, -0.15083039, -0.09102664, 0.065680414, -0.06668183, -0.18805085, -0.02785943, 0.06386912, 0.09340653, 0.0032584765, 0.060902752) * go_1(1.0, -1.0);\n    result += mat4(-0.061221372, -0.0020573896, 0.063335806, 0.046898697, -0.030530764, 0.27301106, 0.23682626, 0.14863367, -0.034555666, 0.024279105, -0.176423, 0.018163674, -0.00015057978, 0.1575829, 0.25034854, 0.054726984) * go_1(1.0, 0.0);\n    result += mat4(-0.03807849, -0.0440673, 0.038429137, -0.029738983, 0.035449427, -0.44138825, -0.16462126, -0.015045709, 0.010627751, -0.12178318, -0.07076098, -0.059846148, 0.0009871369, -0.07265447, -0.01998304, -0.018729536) * go_1(1.0, 1.0);\n    result += vec4(-0.0016514715, -0.0038319482, -0.0073834592, -0.0059920377);\n    return result;\n}\nvoid main() { frag = hook(); }\n",
  "#version 300 es\nprecision highp float;\nprecision highp sampler2D;\nuniform sampler2D uIn;\nout vec4 frag;\nvec4 tap(vec2 off) {\n  ivec2 s = textureSize(uIn, 0);\n  ivec2 p = clamp(ivec2(gl_FragCoord.xy) + ivec2(off), ivec2(0), s - 1);\n  return texelFetch(uIn, p, 0);\n}\n#define go_0(x_off, y_off) (max((tap(vec2(x_off, y_off))), 0.0))\nvec4 hook() {\n    vec4 result = mat4(0.010651157, 0.0018537974, 0.0051580826, 0.0020901994, -0.41468114, -0.08517094, -0.04803197, 0.008413933, 0.014026587, 0.012820705, 0.01553548, 0.01283508, -0.040812977, -0.015933262, -0.01949977, -0.011502392) * go_0(-1.0, -1.0);\n    result += mat4(0.2278103, 0.06374709, 0.062103115, 0.02010158, -0.01932597, 0.01159983, -0.35690293, -0.062822886, 0.29807624, 0.036038283, 0.028565003, -0.025969796, -0.24225195, -0.06635989, -0.06890857, -0.010140013) * go_0(-1.0, 0.0);\n    result += mat4(-0.009164529, -0.0036277112, 0.19577485, 0.05511193, 0.025875263, 0.020616682, 0.02919653, 0.030669902, 0.00751339, -0.00551052, 0.2690018, 0.035395138, -0.013392302, -0.03666098, -0.23751089, -0.11222924) * go_0(-1.0, 1.0);\n    result += mat4(0.017815048, 0.011143683, -0.002918766, -0.0042153858, -0.01929562, -0.3405707, 0.039267153, 0.0041966257, 0.0026771557, 0.009982735, 0.00087975257, 0.003984122, 0.0062404936, -0.04230462, 0.001981855, -0.0145921325) * go_0(0.0, -1.0);\n    result += mat4(-0.02615864, 0.2872578, 0.08103852, 0.11812216, -0.031988684, -0.08532163, -0.094653316, -0.42660478, 0.00077043264, 0.284553, -0.015517693, 0.036667597, 0.14234932, -0.20201443, -0.017204845, -0.111502305) * go_0(0.0, 0.0);\n    result += mat4(-0.11529456, -0.09024149, -0.2545015, 0.08581955, -0.020051582, -0.031601675, -0.031320736, -0.051691536, -0.019313173, 0.028963564, 0.017521648, 0.3159018, 0.179573, 0.19400181, 0.382411, 0.076367974) * go_0(0.0, 1.0);\n    result += mat4(-0.016741822, -0.001993879, -0.01517403, -0.010949569, 0.01859244, 0.042316843, 0.00025326485, -0.007079785, 0.001070783, 0.000911405, -0.0024269924, -0.0014501393, -0.01206317, 0.007300575, -0.0062582446, -0.0016001783) * go_0(1.0, -1.0);\n    result += mat4(-0.06300321, -0.20786348, 0.019603852, 0.020122321, 0.022107193, 0.036766138, 0.013046632, 0.02677947, -0.0006842017, -0.044024136, 0.0109439045, 0.0040129004, 0.009831765, 0.15807834, -0.05166107, -0.014462446) * go_0(1.0, 0.0);\n    result += mat4(-0.023205867, -0.049788095, -0.08251341, -0.26488927, 0.0029636251, 0.021618038, -0.0057556895, 0.018444102, 0.0064643323, -0.027886944, 0.010029941, -0.041902024, -0.021232832, -0.0072857663, 0.02056806, 0.18491453) * go_0(1.0, 1.0);\n    result += vec4(-0.00016697648, -0.00015957489, 0.00017437353, -0.00019393339);\n    return result;\n}\nvoid main() { frag = hook(); }\n"
] as const;

const DEPTH = `#version 300 es
precision highp float;
precision highp sampler2D;
uniform sampler2D uFeat;
uniform sampler2D uSrc;
out vec4 frag;
void main() {
  vec2 srcSize = vec2(textureSize(uFeat, 0));
  vec2 outSize = srcSize * 2.0;
  vec2 uv = vec2(gl_FragCoord.x, outSize.y - gl_FragCoord.y) / outSize;
  vec2 f0 = fract(uv * srcSize);
  ivec2 sub = ivec2(f0 * 2.0);
  vec2 featUv = (vec2(0.5) - f0) / srcSize + uv;
  float residual = texture(uFeat, featUv)[sub.y * 2 + sub.x];
  vec3 base = texture(uSrc, uv).rgb;
  frag = vec4(clamp(base + vec3(residual), 0.0, 1.0), 1.0);
}`;

const PRESENT = `#version 300 es
precision highp float;
uniform sampler2D uHD;
uniform vec4 uFit;
uniform vec4 uGrade;
uniform float uRange;
uniform float uAssist;
in vec2 vUv;
out vec4 frag;
vec3 tap(vec2 uv) {
  return texture(uHD, uv).rgb;
}
void main() {
  vec2 local = (vUv - uFit.xy) / max(uFit.zw, vec2(0.0001));
  if (local.x < 0.0 || local.y < 0.0 || local.x > 1.0 || local.y > 1.0) {
    frag = vec4(0.027, 0.031, 0.047, 1.0);
    return;
  }
  vec2 uv = vec2(local.x, 1.0 - local.y);
  vec3 color = tap(uv);
  // Chrome decodes the Vita's NV12 as limited-range. The plugin wants full range and BT.601.
  if (uRange > 0.5) {
    color = (mat3(
      0.87256863, -0.00586266, -0.00586275,
     -0.01150981,  0.86692138, -0.01150980,
     -0.00223529, -0.00223519,  0.87619608
    ) * (color * 255.0) + vec3(16.0)) / 255.0;
  }
  if (uGrade.w > 0.001) {
    vec2 px = 1.0 / vec2(textureSize(uHD, 0));
    vec3 blur = (
      tap(uv + vec2(px.x, 0.0)) +
      tap(uv - vec2(px.x, 0.0)) +
      tap(uv + vec2(0.0, px.y)) +
      tap(uv - vec2(0.0, px.y))
    ) * 0.25;
    color += (color - blur) * uGrade.w;
  }
  color = (color - 0.5) * uGrade.y + 0.5 + uGrade.x;
  float luma = dot(color, vec3(0.2126, 0.7152, 0.0722));
  color = mix(vec3(luma), color, uGrade.z);
  if (uAssist > 0.5) {
    float gap = color.r - color.g;
    color.r = clamp(color.r + gap * 0.2, 0.0, 1.0);
    color.b = clamp(color.b + abs(gap) * 0.7, 0.0, 1.0);
  }
  frag = vec4(clamp(color, 0.0, 1.0), 1.0);
}`;

const VERT = `#version 300 es
layout(location=0) in vec2 a;
out vec2 vUv;
void main() {
  vUv = vec2(a.x * 0.5 + 0.5, 0.5 - a.y * 0.5);
  gl_Position = vec4(a, 0.0, 1.0);
}`;

function compile(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("Could not create a shader.");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader) || "Shader failed.";
    gl.deleteShader(shader);
    throw new Error(log);
  }
  return shader;
}

function link(gl: WebGL2RenderingContext, vert: string, frag: string): WebGLProgram {
  const vs = compile(gl, gl.VERTEX_SHADER, vert);
  const fs = compile(gl, gl.FRAGMENT_SHADER, frag);
  const prog = gl.createProgram();
  if (!prog) throw new Error("Could not create a program.");
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(prog) || "Link failed.";
    gl.deleteProgram(prog);
    throw new Error(log);
  }
  return prog;
}

const PASSTHROUGH = `#version 300 es
precision highp float;
layout(location=0) in vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }
`;

function floatTarget(gl: WebGL2RenderingContext, w: number, h: number) {
  gl.getExtension("EXT_color_buffer_float");
  gl.getExtension("EXT_color_buffer_half_float");
  const tex = gl.createTexture();
  if (!tex) throw new Error("texture");
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
  const fb = gl.createFramebuffer();
  if (!fb) throw new Error("framebuffer");
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
  if (status !== gl.FRAMEBUFFER_COMPLETE) {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, w, h, 0, gl.RGBA, gl.FLOAT, null);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  }
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
    throw new Error("float framebuffer");
  }
  return { tex, fb };
}

function colorTarget(gl: WebGL2RenderingContext, w: number, h: number) {
  const tex = gl.createTexture();
  if (!tex) throw new Error("texture");
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  const fb = gl.createFramebuffer();
  if (!fb) throw new Error("framebuffer");
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  return { tex, fb };
}

export function probeEnhance(): string | null {
  const canvas = document.createElement("canvas");
  canvas.width = 8;
  canvas.height = 8;
  const gl = canvas.getContext("webgl2");
  if (!gl) return "no webgl2";
  try {
    for (const source of CONV) link(gl, PASSTHROUGH, source);
    link(gl, PASSTHROUGH, DEPTH);
    link(gl, VERT, PRESENT);
    floatTarget(gl, 4, 4);
  } catch (error) {
    return error instanceof Error ? error.message : "shader error";
  }
  return null;
}

const BLIT = `#version 300 es
precision highp float;
uniform sampler2D uIn;
uniform vec2 uOut;
out vec4 frag;
void main() {
  vec2 src = vec2(textureSize(uIn, 0));
  float srcAspect = src.x / max(src.y, 1.0);
  float outAspect = uOut.x / max(uOut.y, 1.0);
  vec2 fit = outAspect > srcAspect ? vec2(srcAspect / outAspect, 1.0) : vec2(1.0, outAspect / srcAspect);
  vec2 origin = (vec2(1.0) - fit) * 0.5;
  vec2 local = (gl_FragCoord.xy / uOut - origin) / fit;
  if (local.x < 0.0 || local.y < 0.0 || local.x > 1.0 || local.y > 1.0) {
    frag = vec4(0.0, 0.0, 0.0, 1.0);
    return;
  }
  frag = vec4(texture(uIn, local).rgb, 1.0);
}`;

export type PictureGrade = {
  brightness: number;
  contrast: number;
  saturation: number;
  sharpness: number;
};

export type EnhanceMode = "grade" | "720" | "1080" | "1440";

const COPY = `#version 300 es
precision highp float;
uniform sampler2D uSrc;
out vec4 frag;
void main() {
  vec2 size = vec2(textureSize(uSrc, 0));
  vec2 uv = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y) / size;
  frag = vec4(texture(uSrc, uv).rgb, 1.0);
}`;

export type EnhanceControl = {
  mode: EnhanceMode;
  grade: () => PictureGrade;
  range?: () => "full" | "limited";
  assist?: () => boolean;
  wantsMaster?: () => boolean;
  captureFilters?: () => boolean;
  onMaster?: (canvas: HTMLCanvasElement) => void;
};

export function startEnhance(
  canvas: HTMLCanvasElement,
  video: HTMLVideoElement | HTMLCanvasElement,
  control: EnhanceControl,
): () => void {
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    desynchronized: true,
    powerPreference: "high-performance",
  });
  if (!gl) return () => {};

  let dead = false;
  let conv: WebGLProgram[];
  let depth: WebGLProgram;
  let present: WebGLProgram;
  let blit: WebGLProgram;
  let copy: WebGLProgram;
  try {
    conv = CONV.map((source) => link(gl, PASSTHROUGH, source));
    depth = link(gl, PASSTHROUGH, DEPTH);
    present = link(gl, VERT, PRESENT);
    blit = link(gl, PASSTHROUGH, BLIT);
    copy = link(gl, PASSTHROUGH, COPY);
    floatTarget(gl, 4, 4);
  } catch {
    return () => {};
  }

  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

  const source = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, source);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));

  let modeKey = "";
  let outW = 0;
  let outH = 0;
  let layers: { tex: WebGLTexture; fb: WebGLFramebuffer }[] = [];
  let hd: { tex: WebGLTexture; fb: WebGLFramebuffer } | null = null;
  let shown: { tex: WebGLTexture; fb: WebGLFramebuffer } | null = null;
  let master: { tex: WebGLTexture; fb: WebGLFramebuffer; w: number; h: number } | null = null;
  let master2d: HTMLCanvasElement | null = null;
  let masterCtx: CanvasRenderingContext2D | null = null;
  let masterPixels: Uint8Array | null = null;
  let raf = 0;
  let frameHandle = 0;
  let dirty = false;
  let drawing = false;

  const draw = (prog: WebGLProgram) => {
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  const fitBox = (vw: number, vh: number, maxW: number, maxH: number) => {
    const scale = Math.min(maxW / vw, maxH / vh);
    let w = Math.max(2, Math.round(vw * scale));
    let h = Math.max(2, Math.round((w * vh) / vw));
    if (h > maxH) {
      h = maxH;
      w = Math.max(2, Math.round((h * vw) / vh));
    }
    if (w > maxW) {
      w = maxW;
      h = Math.max(2, Math.round((w * vh) / vw));
    }
    return { w, h };
  };

  const outputBox = (vw: number, vh: number, mode: EnhanceMode) => {
    if (mode === "720") return fitBox(vw, vh, 1280, 720);
    if (mode === "1440") return fitBox(vw, vh, 2560, 1440);
    return { w: vw * 2, h: vh * 2 };
  };

  const ensure = (vw: number, vh: number, mode: EnhanceMode) => {
    const key = `${mode}:${vw}x${vh}`;
    if (key === modeKey && (mode === "grade" ? shown : hd)) return;
    modeKey = key;
    if (mode === "grade") {
      layers = [];
      hd = null;
      shown = colorTarget(gl, vw, vh);
      outW = vw;
      outH = vh;
      return;
    }
    layers = [0, 1, 2].map(() => floatTarget(gl, vw, vh));
    hd = colorTarget(gl, vw * 2, vh * 2);
    const box = outputBox(vw, vh, mode);
    shown = box.w === vw * 2 && box.h === vh * 2 ? hd : colorTarget(gl, box.w, box.h);
    outW = box.w === vw * 2 && box.h === vh * 2 ? vw * 2 : box.w;
    outH = box.w === vw * 2 && box.h === vh * 2 ? vh * 2 : box.h;
  };

  const presentLatest = () => {
    if (dead || drawing || !dirty) return;
    const vw = video instanceof HTMLVideoElement ? video.videoWidth : video.width;
    const vh = video instanceof HTMLVideoElement ? video.videoHeight : video.height;
    if (!vw || !vh) return;
    const mode = control.mode;
    drawing = true;
    dirty = false;
    ensure(vw, vh, mode);
    if (!shown || (mode !== "grade" && !hd)) {
      drawing = false;
      return;
    }
    gl.activeTexture(gl.TEXTURE0);
    if (mode === "grade") {
      gl.bindFramebuffer(gl.FRAMEBUFFER, shown.fb);
      gl.viewport(0, 0, vw, vh);
      gl.bindTexture(gl.TEXTURE_2D, source);
      gl.useProgram(copy);
      gl.uniform1i(gl.getUniformLocation(copy, "uSrc"), 0);
      draw(copy);
    } else if (hd) {
      for (let i = 0; i < 3; i++) {
        const input = i === 0 ? source : layers[i - 1].tex;
        gl.bindFramebuffer(gl.FRAMEBUFFER, layers[i].fb);
        gl.viewport(0, 0, vw, vh);
        gl.bindTexture(gl.TEXTURE_2D, input);
        gl.useProgram(conv[i]);
        gl.uniform1i(gl.getUniformLocation(conv[i], "uIn"), 0);
        draw(conv[i]);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, hd.fb);
      gl.viewport(0, 0, vw * 2, vh * 2);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, layers[2].tex);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, source);
      gl.useProgram(depth);
      gl.uniform1i(gl.getUniformLocation(depth, "uFeat"), 0);
      gl.uniform1i(gl.getUniformLocation(depth, "uSrc"), 1);
      draw(depth);
      if (shown !== hd) {
        const box = outputBox(vw, vh, mode);
        gl.bindFramebuffer(gl.FRAMEBUFFER, shown.fb);
        gl.viewport(0, 0, box.w, box.h);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, hd.tex);
        gl.useProgram(blit);
        gl.uniform1i(gl.getUniformLocation(blit, "uIn"), 0);
        gl.uniform2f(gl.getUniformLocation(blit, "uOut"), box.w, box.h);
        draw(blit);
      }
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = Math.max(2, Math.round(canvas.clientWidth * dpr));
    const ch = Math.max(2, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }
    const grade = control.grade();
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, cw, ch);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, shown.tex);
    gl.useProgram(present);
    gl.uniform1i(gl.getUniformLocation(present, "uHD"), 0);
    gl.uniform4f(gl.getUniformLocation(present, "uFit"), 0, 0, 1, 1);
    gl.uniform4f(
      gl.getUniformLocation(present, "uGrade"),
      grade.brightness / 200,
      1 + grade.contrast / 200,
      1 + grade.saturation / 100,
      (grade.sharpness / 100) * 1.4,
    );
    gl.uniform1f(gl.getUniformLocation(present, "uRange"), control.range?.() === "full" ? 1 : 0);
    gl.uniform1f(gl.getUniformLocation(present, "uAssist"), control.assist?.() ? 1 : 0);
    draw(present);
    if (control.wantsMaster?.() && shown && outW > 0 && outH > 0) {
      if (!master || master.w !== outW || master.h !== outH) master = { ...colorTarget(gl, outW, outH), w: outW, h: outH };
      gl.bindFramebuffer(gl.FRAMEBUFFER, master.fb);
      gl.viewport(0, 0, outW, outH);
      gl.bindTexture(gl.TEXTURE_2D, shown.tex);
      gl.useProgram(present);
      gl.uniform1i(gl.getUniformLocation(present, "uHD"), 0);
      gl.uniform4f(gl.getUniformLocation(present, "uFit"), 0, 0, 1, 1);
      const bake = control.captureFilters?.() !== false;
      gl.uniform4f(
        gl.getUniformLocation(present, "uGrade"),
        bake ? grade.brightness / 200 : 0,
        bake ? 1 + grade.contrast / 200 : 1,
        bake ? 1 + grade.saturation / 100 : 1,
        bake ? (grade.sharpness / 100) * 1.4 : 0,
      );
      gl.uniform1f(gl.getUniformLocation(present, "uRange"), control.range?.() === "full" ? 1 : 0);
      gl.uniform1f(gl.getUniformLocation(present, "uAssist"), bake && control.assist?.() ? 1 : 0);
      draw(present);
      const count = outW * outH * 4;
      if (!masterPixels || masterPixels.length !== count) masterPixels = new Uint8Array(count);
      gl.readPixels(0, 0, outW, outH, gl.RGBA, gl.UNSIGNED_BYTE, masterPixels);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      if (!master2d) master2d = document.createElement("canvas");
      if (master2d.width !== outW) master2d.width = outW;
      if (master2d.height !== outH) master2d.height = outH;
      masterCtx = masterCtx && master2d === masterCtx.canvas ? masterCtx : master2d.getContext("2d", { alpha: false });
      if (masterCtx) {
        const image = masterCtx.createImageData(outW, outH);
        const stride = outW * 4;
        for (let y = 0; y < outH; y++) {
          image.data.set(masterPixels.subarray((outH - 1 - y) * stride, (outH - y) * stride), y * stride);
        }
        masterCtx.putImageData(image, 0, 0);
        control.onMaster?.(master2d);
      }
    }
    gl.flush();
    drawing = false;
    if (dirty) presentLatest();
  };

  const onVideoFrame = () => {
    if (dead) return;
    const ready = video instanceof HTMLVideoElement ? video.readyState >= 2 && video.videoWidth > 0 : video.width > 0;
    if (ready) {
      gl.bindTexture(gl.TEXTURE_2D, source);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
      dirty = true;
      presentLatest();
    }
    const withCb = video as HTMLVideoElement & {
      requestVideoFrameCallback?: (cb: () => void) => number;
    };
    if (video instanceof HTMLVideoElement && withCb.requestVideoFrameCallback) {
      frameHandle = withCb.requestVideoFrameCallback(onVideoFrame);
    }
  };

  const withCb = video as HTMLVideoElement & {
    requestVideoFrameCallback?: (cb: () => void) => number;
  };
  if (!(video instanceof HTMLVideoElement) || !withCb.requestVideoFrameCallback) {
    const poll = window.setInterval(onVideoFrame, 8);
    return () => {
      dead = true;
      window.clearInterval(poll);
      cancelAnimationFrame(raf);
    };
  }
  onVideoFrame();
  return () => {
    dead = true;
    cancelAnimationFrame(raf);
    const cancellable = video as HTMLVideoElement & {
      cancelVideoFrameCallback?: (id: number) => void;
    };
    cancellable.cancelVideoFrameCallback?.(frameHandle);
  };
}

export type CrtMode = "scan" | "slot" | "shadow";

const CRT_VERT = `#version 300 es
layout(location=0) in vec2 a;
out vec2 vUv;
void main() {
  vUv = vec2(a.x * 0.5 + 0.5, 0.5 - a.y * 0.5);
  gl_Position = vec4(a, 0.0, 1.0);
}`;

const CRT_FRAG = `#version 300 es
precision highp float;
uniform sampler2D uSrc;
uniform int uMode;
uniform vec4 uCrop;
in vec2 vUv;
out vec4 frag;
void main() {
  vec2 uv = vUv;
  if (uv.x < uCrop.x || uv.y < uCrop.y || uv.x > uCrop.x + uCrop.z || uv.y > uCrop.y + uCrop.w) {
    frag = vec4(0.0);
    return;
  }
  vec2 size = vec2(textureSize(uSrc, 0));
  vec3 color = texture(uSrc, uv).rgb;
  float scan = 0.72 + 0.28 * (0.5 + 0.5 * sin(uv.y * size.y * 3.14159));
  if (uMode == 0) {
    color *= scan;
    vec3 bleed = texture(uSrc, uv + vec2(1.2 / size.x, 0.0)).rgb + texture(uSrc, uv - vec2(1.2 / size.x, 0.0)).rgb;
    color = color * 0.84 + bleed * 0.08;
  } else if (uMode == 1) {
    float col = mod(floor(uv.x * size.x), 3.0);
    vec3 mask = col < 0.5 ? vec3(1.0, 0.22, 0.22) : col < 1.5 ? vec3(0.22, 1.0, 0.22) : vec3(0.28, 0.28, 1.0);
    color *= mix(vec3(0.62), mask, 0.9);
    color *= 0.9 + 0.1 * scan;
  } else {
    float col = mod(floor(uv.x * size.x) + mod(floor(uv.y * size.y), 2.0), 3.0);
    vec3 mask = col < 0.5 ? vec3(1.0, 0.28, 0.28) : col < 1.5 ? vec3(0.28, 1.0, 0.28) : vec3(0.32, 0.32, 1.0);
    color *= mix(vec3(0.58), mask, 0.82);
    color *= scan;
  }
  float vig = smoothstep(1.08, 0.42, length((vUv - 0.5) * vec2(1.2, 1.05)));
  color *= mix(0.78, 1.0, vig);
  frag = vec4(clamp(color, 0.0, 1.0), 1.0);
}`;

export function startCrt(
  canvas: HTMLCanvasElement,
  sourceOf: () => CanvasImageSource | null,
  modeOf: () => CrtMode,
  cropOf: () => { x: number; y: number; w: number; h: number } = () => ({ x: 0, y: 0, w: 1, h: 1 }),
): () => void {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    premultipliedAlpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    desynchronized: true,
    preserveDrawingBuffer: true,
    powerPreference: "high-performance",
  });
  if (!gl) return () => {};
  const program = link(gl, CRT_VERT, CRT_FRAG);
  const tex = gl.createTexture();
  const quad = gl.createBuffer();
  if (!program || !tex || !quad) return () => {};
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const modeUniform = gl.getUniformLocation(program, "uMode");
  const cropUniform = gl.getUniformLocation(program, "uCrop");
  let dead = false;
  let raf = 0;
  const tick = () => {
    if (dead) return;
    const source = sourceOf();
    if (source) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = Math.max(2, Math.round(canvas.clientWidth * dpr));
      const ch = Math.max(2, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      gl.useProgram(program);
      gl.uniform1i(gl.getUniformLocation(program, "uSrc"), 0);
      const mode = modeOf();
      const crop = cropOf();
      gl.uniform1i(modeUniform, mode === "slot" ? 1 : mode === "shadow" ? 2 : 0);
      gl.uniform4f(cropUniform, crop.x, crop.y, crop.w, crop.h);
      gl.bindBuffer(gl.ARRAY_BUFFER, quad);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  return () => {
    dead = true;
    cancelAnimationFrame(raf);
  };
}

function sourceSize(source: CanvasImageSource): { w: number; h: number } {
  if (source instanceof HTMLVideoElement) return { w: source.videoWidth, h: source.videoHeight };
  if (source instanceof HTMLCanvasElement) return { w: source.width, h: source.height };
  return { w: 0, h: 0 };
}

let crtPaint: {
  canvas: HTMLCanvasElement;
  gl: WebGL2RenderingContext;
  tex: WebGLTexture;
  buffer: WebGLBuffer;
  mode: WebGLUniformLocation | null;
  crop: WebGLUniformLocation | null;
} | null = null;

export function paintCrt(
  target: HTMLCanvasElement,
  source: CanvasImageSource,
  mode: CrtMode,
  crop: { x: number; y: number; w: number; h: number },
) {
  const { w, h } = sourceSize(source);
  const ctx = target.getContext("2d");
  if (!w || !h || !ctx) return;
  if (!crtPaint) {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: true,
    });
    const program = gl ? link(gl, CRT_VERT, CRT_FRAG) : null;
    const tex = gl?.createTexture() ?? null;
    const buffer = gl?.createBuffer() ?? null;
    if (!gl || !program || !tex || !buffer) {
      target.width = w;
      target.height = h;
      ctx.drawImage(source, 0, 0, w, h);
      return;
    }
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    crtPaint = {
      canvas,
      gl,
      tex,
      buffer,
      mode: gl.getUniformLocation(program, "uMode"),
      crop: gl.getUniformLocation(program, "uCrop"),
    };
    gl.useProgram(program);
    gl.uniform1i(gl.getUniformLocation(program, "uSrc"), 0);
  }
  const paint = crtPaint;
  if (paint.canvas.width !== w) paint.canvas.width = w;
  if (paint.canvas.height !== h) paint.canvas.height = h;
  const gl = paint.gl;
  gl.viewport(0, 0, w, h);
  gl.bindTexture(gl.TEXTURE_2D, paint.tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source as TexImageSource);
  gl.uniform1i(paint.mode, mode === "slot" ? 1 : mode === "shadow" ? 2 : 0);
  gl.uniform4f(paint.crop, crop.x, crop.y, crop.w, crop.h);
  gl.bindBuffer(gl.ARRAY_BUFFER, paint.buffer);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  if (target.width !== w) target.width = w;
  if (target.height !== h) target.height = h;
  ctx.drawImage(paint.canvas, 0, 0, w, h);
}
