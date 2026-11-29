import test from "ava";

/**
 * Reference implementation of `soft-light.frag`.
 *
 * Mirrors the GLSL branch structure (including `step` boundary semantics) so
 * the expectations below exercise the exact shader math on a per-channel basis.
 *
 * @param {Number} s - The source value in [0, 1].
 * @param {Number} b - The destination (base) value in [0, 1].
 * @param {Number} opacity - The layer opacity.
 * @return {Number} The blended value.
 */

function softLight(s, b, opacity) {

	const step = (edge, x) => (x >= edge ? 1 : 0);
	const mix = (x, y, a) => x * (1 - a) + y * a;

	const w = step(0.5, s);

	// Dark branch: B - (1 - 2S) * B * (1 - B).
	const a = b - (1 - 2 * s) * b * (1 - b);

	// Light branch: B + (2S - 1) * (D(B) - B).
	const dPolynomial = ((16 * b - 12) * b + 4) * b;
	const dSquareRoot = Math.sqrt(b);
	const d = mix(dPolynomial, dSquareRoot, step(0.25, b));
	const cLight = b + (2 * s - 1) * (d - b);

	const c = mix(a, cLight, w);
	return mix(b, c, opacity);

}

test("soft light: source below 0.5 keeps its established values", (t) => {

	t.is(softLight(0, 0.5, 1), 0.25);
	t.is(softLight(0, 0.5, 0.5), 0.375);
	t.is(softLight(0.25, 1, 1), 1);
	t.is(softLight(0.25, 1, 0.5), 1);

});

test("soft light: source 1 with black base stays black", (t) => {

	t.is(softLight(1, 0, 1), 0);
	t.is(softLight(1, 0, 0.5), 0);

});

test("soft light: source 0.5 leaves the base untouched", (t) => {

	for(const opacity of [1, 0.5]) {

		t.is(softLight(0.5, 0.5, opacity), 0.5);
		t.is(softLight(0.5, 1, opacity), 1);
		t.is(softLight(0.5, 0.2, opacity), 0.2);

	}

});

test("soft light: source 0.5 is the identity for every base", (t) => {

	for(const opacity of [1, 0.5]) {

		for(let i = 0; i <= 20; i++) {

			const b = i / 20;
			t.true(Math.abs(softLight(0.5, b, opacity) - b) < 1e-12);

		}

	}

});

test("soft light: source 1 with white base stays white on both layers", (t) => {

	t.is(softLight(1, 1, 1), 1);
	t.is(softLight(1, 1, 0.5), 1);

});

test("soft light: source 1 matches the specified highlight values", (t) => {

	t.is(softLight(1, 0.25, 1), 0.5);
	t.is(softLight(1, 0.25, 0.5), 0.375);
	t.true(Math.abs(softLight(1, 0.2, 1) - 0.448) < 5e-4);

});

test("soft light: source 0.8 with base 0.8", (t) => {

	t.true(Math.abs(softLight(0.8, 0.8, 1) - 0.8567) < 5e-4);
	t.true(Math.abs(softLight(0.8, 0.8, 0.5) - 0.8283) < 5e-4);

});

test("soft light: D(B) branches meet continuously at B = 0.25", (t) => {

	const polynomial = ((16 * 0.25 - 12) * 0.25 + 4) * 0.25;
	t.is(polynomial, Math.sqrt(0.25));

});
