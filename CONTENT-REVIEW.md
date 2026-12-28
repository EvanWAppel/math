# CONTENT-REVIEW — math

Evan's pass before the domain goes on (D-004). Every row is quoted from `legacy/index.html` as ported, verbatim. Tick a row once you've checked it against its source, or against your own reading where it has none. A correction is a DECISIONS entry plus a golden exclusion, and is never a silent edit. The agent listed these and did not judge them.

Numbers in brackets are the page's own source marks (see §4).

## 1. Cited statements

Every paragraph that carries a source mark, in page order. Dated and attributed claims are marked **(dated)**.

- [ ] **Trigonometry and calculus, drawn from one circle** — Drag the black point. Its height above the center is the sine of the angle and its sideways distance is the cosine. [2] Everything below, up to the fundamental theorem of calculus, comes from watching those two lengths change.
- [ ] **A radian is the radius, bent around the rim** — Take a string as long as the radius and lay it along the edge of the circle. The angle it covers is one radian. In textbook words, one radian is the central angle whose arc equals the radius in length. [1]
- [ ] **A radian is the radius, bent around the rim** — The rim is 2π radii long, so a full turn is 2π radians, or about 6.28. [1] Six strings fit, with a little left over.
- [ ] **A radian is the radius, bent around the rim** — A radian is therefore a ratio of two lengths, arc over radius. [1] That gives the arc length formula with nothing extra to remember:
- [ ] **Sine and cosine are the two legs of one triangle** — On a circle of radius 1, walk an arc of length t from the right-hand side. Where you stop, the x-value is cos t and the y-value is sin t. [2]
- [ ] **Sine and cosine are the two legs of one triangle** — This is the Pythagorean identity, and it holds for every real number t. [2]
- [ ] **Tangent is the steepness of the radius** — Tangent is the ratio of the y-value to the x-value of the point on the circle. [3] Rise over run is also how you measure a slope, so tan θ is simply how steep the radius is.
- [ ] **Tangent is the steepness of the radius** — At 90° the run is zero. The ratio has no value there, since it is only defined when x is not 0. [3] The other three functions are reciprocals: secant of cosine, cosecant of sine, cotangent of tangent. [3]
- [ ] **Sine got its name from a mistranslation** — Hipparchus made the first known table of chords around 140 BC. Around the year 500, Aryabhata tabulated half-chords instead, which are sines in all but name, and he called them jya. [5] **(dated)**
- [ ] **Sine got its name from a mistranslation** — Arabic writers copied the sound as jiba, a word with no meaning of its own. It was later read as jaib, “fold”, and European translators put that into Latin as sinus, also “fold”. [5]
- [ ] **Four numbers shape every wave** — Unroll the circle and the height of the point draws a wave. Any curve with this shape is called sinusoidal, [4] and four numbers set it:
- [ ] **Four numbers shape every wave** — A is the stretch: the amplitude |A| is the height above the midline. [4] B is the pace: one full cycle takes 2π/|B|. [4] C slides the wave sideways, by C/B. [4] D lifts the midline to y = D. [4]
- [ ] **A derivative is the slope you get when the gap closes** — Slope needs two points, but a curve has a different steepness at every one. So take two points a gap h apart, draw the line through them, and shrink the gap. The slope of that secant line is a difference quotient. [6]
- [ ] **A derivative is the slope you get when the gap closes** — When the slopes settle on one value, that limit is the slope of the tangent line, and it is named the derivative. [6]
- [ ] **A derivative is the slope you get when the gap closes** — It measures the instantaneous rate of change. If f is your position, the derivative is your velocity. [7]
- [ ] **The slope of sine is cosine** — Slide along the wave and write down the slope at every point. The record you make is the cosine curve. [8]
- [ ] **The slope of sine is cosine** — The circle shows why. Take a tiny step along the rim. You move at right angles to the radius, so the fraction of your step that goes upward is cos x, and the fraction that goes sideways is −sin x. The algebraic proof rests on the same picture, through the limit of sin h/h, which is 1. [8]
- [ ] **The slope of sine is cosine** — That limit is 1 only because the angle is in radians. Keep going and the fourth derivative of sine is sine again. [8]
- [ ] **An integral is a sum of slivers** — To measure the area under a curve, cover it with thin rectangles and add them up. The definite integral is the limit of that sum as the number of rectangles grows without end, whenever the limit exists. [9]
- [ ] **An integral is a sum of slivers** — Area below the axis counts as negative, so the result is a net signed area, which can be positive, negative or zero. [10]
- [ ] **An integral is a sum of slivers** — The idea is old. Archimedes used the method of exhaustion around 225 BC to find the area of a segment of a parabola. [12] **(dated)**
- [ ] **Slope and area undo each other** — Sweep out the area under cosine and plot the running total. The total traces sine, the very curve whose slope was cosine. This is the fundamental theorem of calculus, and it links differentiation with integration. [11]
- [ ] **Slope and area undo each other** — Part 1 says the running total of a continuous function grows at a rate equal to that function. [11] Move the edge right by a sliver and you add a strip as tall as the curve is right there. Part 2 turns that into a shortcut, evaluating a definite integral from an antiderivative F: [10]
- [ ] **Slope and area undo each other** — Newton gave the first clear statement of the theorem in a tract of October 1666. Leibniz, working with sums and differences, gave us dx and had settled on the ∫ sign by 1675. [12] **(dated)**
- [ ] **Sine can be rebuilt from its slopes at a single point** — At x = 0, sine and its derivatives run 0, 1, 0, −1 and repeat. A Taylor polynomial is built to match a function near a chosen value, [13] and centered at 0 it is called a Maclaurin polynomial. [14] For sine it gives: [15]
- [ ] **Sine can be rebuilt from its slopes at a single point** — Each new term holds the polynomial to the wave a little longer. With all of them, the series equals sine for every real x. [13]

## 2. Formulas

Each displayed equation, as the MathML renders it.

- [ ] **A radian is the radius, bent around the rim** — `s = r θ`
- [ ] **Sine and cosine are the two legs of one triangle** — `sin² t + cos² t = 1`
- [ ] **Tangent is the steepness of the radius** — `tan θ = sin θ / cos θ`
- [ ] **Four numbers shape every wave** — `y = A sin(Bx − C) + D`
- [ ] **A derivative is the slope you get when the gap closes** — `f′(x) = lim_{h→0} [f(x + h) − f(x)] / h`
- [ ] **The slope of sine is cosine** — `d/dx sin x = cos x`
- [ ] **The slope of sine is cosine** — `d/dx cos x = −sin x`
- [ ] **An integral is a sum of slivers** — `∫ₐᵇ f(x) dx = lim_{n→∞} Σᵢ₌₁ⁿ f(xᵢ) Δx`
- [ ] **Slope and area undo each other** — `∫ₐᵇ f(x) dx = F(b) − F(a)`
- [ ] **Sine can be rebuilt from its slopes at a single point** — `sin x = x − x³/3! + x⁵/5! − x⁷/7! + ⋯`

## 3. Uncited numbers and claims

The page's own reasoning: the “Try it” prompts and the readouts' fixed labels. The page says explanations without a mark are its own.

- [ ] **Sine and cosine are the two legs of one triangle** — Those two lengths meet at a right angle, and the radius closes the triangle. Pythagoras then says the squares built on the legs fill the square built on the radius, which has area 1: **(attributed)**
- [ ] **Tangent is the steepness of the radius** — To see it as a length, stand a wall against the circle at x = 1 and extend the radius until it hits. A run of 1 makes the rise equal to the slope.
- [ ] **Calculus asks two questions about a curve: how steep, and how much** — Every line below touches the sine wave at one point and matches its slope there. The wave itself is not drawn. The lines alone reveal it, and that is the idea to hold on to: know the slope everywhere, plus one starting height, and you know the curve.
- [ ] **A radian is the radius, bent around the rim** — Try it. Lay down exactly three strings. How far short of the half turn do you stop? That gap is π − 3, about 0.14.
- [ ] **Sine and cosine are the two legs of one triangle** — Try it. Find the angle where the red and blue squares match. Each must be ½, so each side is √½, about 0.707.
- [ ] **Tangent is the steepness of the radius** — Try it. Creep up on 90° from below, then step past it. The hit point runs off the top and comes back from the bottom.
- [ ] **Four numbers shape every wave** — Try it. Press “Make cosine”. Cosine is the sine wave shifted a quarter turn, which is why the two curves look like twins.
- [ ] **A derivative is the slope you get when the gap closes** — Try it. Set h to 0.01. The two points look like one, yet the slope is still perfectly well behaved.
- [ ] **The slope of sine is cosine** — Try it. Stop at the top of the wave. The tangent is flat, and the blue curve crosses zero.
- [ ] **An integral is a sum of slivers** — Try it. Keep n small and switch from left to midpoint. The overshoot and undershoot nearly cancel, so the answer improves for free.
- [ ] **Slope and area undo each other** — Try it. Push the edge past π/2. Cosine dips below the axis, the area starts to shrink, and sine turns downhill.
- [ ] **Sine can be rebuilt from its slopes at a single point** — Try it. Start with one term. The line y = x is the tangent at 0, which is why sin x ≈ x works for small angles.
- [ ] **Sine and cosine** — the “together” readout always shows `1.000`.
- [ ] **Series** — the readout labels: “degree” is 2n − 1 for n terms; “within 0.01 of sine up to |x| =”.

## 4. Sources

The 15 entries, with what the page says each one supports, and the URL as linked.

- [ ] **[1]** Abramson, J. “5.1 Angles”, Precalculus 2e, OpenStax. — *Radians and arc length* — <https://openstax.org/books/precalculus-2e/pages/5-1-angles>
- [ ] **[2]** Abramson, J. “5.2 Unit Circle: Sine and Cosine Functions”, Precalculus 2e, OpenStax. — *Definitions of sine and cosine, Pythagorean identity* — <https://openstax.org/books/precalculus-2e/pages/5-2-unit-circle-sine-and-cosine-functions>
- [ ] **[3]** Abramson, J. “5.3 The Other Trigonometric Functions”, Precalculus 2e, OpenStax. — *Tangent and the reciprocal functions* — <https://openstax.org/books/precalculus-2e/pages/5-3-the-other-trigonometric-functions>
- [ ] **[4]** Abramson, J. “6.1 Graphs of the Sine and Cosine Functions”, Precalculus 2e, OpenStax. — *Amplitude, period, phase shift, midline* — <https://openstax.org/books/precalculus-2e/pages/6-1-graphs-of-the-sine-and-cosine-functions>
- [ ] **[5]** O’Connor, J. J. and Robertson, E. F. “The trigonometric functions”, MacTutor, University of St Andrews. — *Chord tables and the word “sine”* — <https://mathshistory.st-andrews.ac.uk/HistTopics/Trigonometric_functions/>
- [ ] **[6]** Strang, G. and Herman, E. “3.1 Defining the Derivative”, Calculus Volume 1, OpenStax. — *Secants, tangents and the derivative* — <https://openstax.org/books/calculus-volume-1/pages/3-1-defining-the-derivative>
- [ ] **[7]** Strang, G. and Herman, E. “Chapter 3 Key Concepts”, Calculus Volume 1, OpenStax. — *Instantaneous rate of change, velocity* — <https://openstax.org/books/calculus-volume-1/pages/3-key-concepts>
- [ ] **[8]** Strang, G. and Herman, E. “3.5 Derivatives of Trigonometric Functions”, Calculus Volume 1, OpenStax. — *Derivatives of sine and cosine, and their cycle of four* — <https://openstax.org/books/calculus-volume-1/pages/3-5-derivatives-of-trigonometric-functions>
- [ ] **[9]** Strang, G. and Herman, E. “5.2 The Definite Integral”, Calculus Volume 1, OpenStax. — *The integral as a limit of sums* — <https://openstax.org/books/calculus-volume-1/pages/5-2-the-definite-integral>
- [ ] **[10]** Strang, G. and Herman, E. “Chapter 5 Key Concepts”, Calculus Volume 1, OpenStax. — *Net signed area, fundamental theorem part 2* — <https://openstax.org/books/calculus-volume-1/pages/5-key-concepts>
- [ ] **[11]** Strang, G. and Herman, E. “5.3 The Fundamental Theorem of Calculus”, Calculus Volume 1, OpenStax. — *Fundamental theorem part 1* — <https://openstax.org/books/calculus-volume-1/pages/5-3-the-fundamental-theorem-of-calculus>
- [ ] **[12]** O’Connor, J. J. and Robertson, E. F. “A history of the calculus”, MacTutor, University of St Andrews. — *Archimedes, Newton and Leibniz* — <https://mathshistory.st-andrews.ac.uk/HistTopics/The_rise_of_calculus/>
- [ ] **[13]** Strang, G. and Herman, E. “Chapter 6 Key Concepts”, Calculus Volume 2, OpenStax. — *Taylor polynomials, convergence for sine* — <https://openstax.org/books/calculus-volume-2/pages/6-key-concepts>
- [ ] **[14]** Strang, G. and Herman, E. “6.3 Taylor and Maclaurin Series”, Calculus Volume 2, OpenStax. — *Definition of a Maclaurin polynomial* — <https://openstax.org/books/calculus-volume-2/pages/6-3-taylor-and-maclaurin-series>
- [ ] **[15]** Strang, G. and Herman, E. “6.4 Working with Taylor Series”, Calculus Volume 2, OpenStax. — *The series for sine* — <https://openstax.org/books/calculus-volume-2/pages/6-4-working-with-taylor-series>

## 5. Practice answers

Each question, the answer the page marks right, and the explanation it shows.

- [ ] How many degrees is π/3 radians? — choices 30° / 60° / 120° — **right: 60°** — “π radians is a half turn, 180°. A third of that is 60°.”
- [ ] If sin θ = 0.6 and θ is between 0° and 90°, what is cos θ? — choices 0.4 / 0.64 / 0.8 — **right: 0.8** — “The squares must add to 1. 1 − 0.36 = 0.64, and its square root is 0.8.”
- [ ] What is the period of y = 3 sin(4x)? — choices π/2 / 4 / 8π — **right: π/2** — “The period is 2π/4, which is π/2. The 3 changes only the height.”
- [ ] What is the slope of y = sin x at x = π? — choices 0 / 1 / −1 — **right: −1** — “The slope is cos π, which is −1. The wave crosses the axis going down.”
- [ ] What is the area under cos x from 0 to π/2? — choices 1 / π/2 / 0 — **right: 1** — “An antiderivative of cosine is sine, and sin(π/2) − sin 0 = 1.”
- [ ] Over one full turn, from 0 to 2π, what is the integral of cos x? — choices 2π / 4 / 0 — **right: 0** — “Sine starts and ends at 0. The area below the axis cancels the area above it.”

## 6. Sign-off

- [ ] Every row above is ticked, or corrected through a DECISIONS entry, and the domain can be attached (T-V02).
