vec4 blend(const in vec4 dst, const in vec4 src, const in float opacity) {

	// W3C Compositing & Blending Level 2: soft-light (Photoshop variant).
	// S <= 0.5 only modulates the base, so S = 0.5 leaves the base untouched.
	vec3 s = src.rgb;
	vec3 b = dst.rgb;
	vec3 w = step(0.5, s);

	// Dark branch: B - (1 - 2S) * B * (1 - B).
	vec3 a = b - (1.0 - 2.0 * s) * b * (1.0 - b);

	// Light branch: B + (2S - 1) * (D(B) - B).
	// D(B) uses a polynomial below 0.25 and a square root at or above 0.25.
	vec3 dPolynomial = ((16.0 * b - 12.0) * b + 4.0) * b;
	vec3 dSquareRoot = sqrt(b);
	vec3 d = mix(dPolynomial, dSquareRoot, step(0.25, b));
	vec3 cLight = b + (2.0 * s - 1.0) * (d - b);

	vec3 c = mix(a, cLight, w);
	return mix(dst, vec4(c, max(dst.a, src.a)), opacity);

}
