# Film emulation for reusable photographic backgrounds

28 December 2026 · Research and proposed studio workflow · DS-18, TS-08

## What can be reproduced?

A finished photograph records a scene, lighting, optics, exposure, processing and output together. A blue highlight could come from a blue lamp or a color transform. One finished image cannot distinguish them. A repeatable Star Tarot look needs a known input, an editable recipe and a reference output. The original Moth background remains the visual benchmark. Any reconstructed recipe starts as an approximation.

## How film profiles are built

**Model the photographic process.** [Kodak's VISION3 500T technical data](https://www.kodak.com/content/pdfs/KODAK-VISION3-5219-7219-technical-information.pdf) separates spectral sensitivity, density versus log exposure, granularity and contrast transfer at different spatial frequencies (MTF). These answer different questions. Which wavelengths expose each layer? How does density change as exposure rises? How much does density fluctuate? How well does fine detail survive? A negative density curve still needs a viewing transform. [AgX Emulsion](https://github.com/EvianMcKeown/agx-emulsion) illustrates a spectral negative, print and scan workflow. This route suits a known material and process. We have no measured emulsion for Moth.

**Measure paired inputs and outputs.** [FilmMatch's profiling overview](https://www.film-match.com/film-profiling-overview) describes photographing the same color targets on film and digital under matched conditions across exposures. The operator measures the digital patches and the corresponding scans. Sparse samples leave gaps for saturated colors and different illuminants. The result depends on the scan and processing choices. [FilmConvert](https://www.filmconvert.com/help/21) places exposure adjustment before emulation and gives grain its own format control. These are practitioner workflows, not independent accuracy comparisons.

**Apply the second approach to an invented look (proposed).** Develop a known original by hand, save every step and render test targets through the same steps. This creates the pairs missing from the original Moth study. A generated picture can supply a scene. Keep the actual source file because a prompt alone cannot supply identical input pixels for testing.

## What to save for each look (proposed)

| Part | Save | Test |
| --- | --- | --- |
| Input | Source checksum, embedded profile, working space, transfer function, software version, exposure and white balance | Compare the same neutral ramp before grading. Log scene corrections separately. |
| Color | Ordered curves, channel mixer, saturation, hue shifts, input and output domains of any LUT | Render a gray ramp and color patches. Check shadow separation, highlight clipping and hue changes. |
| Light and optics | Highlight threshold, falloff, tint, radius as a fraction of frame width, blur direction and exposure blend | Use bright points and a hard light edge on dark gray. Compare edge profiles at final size. |
| Texture | Grain size at a stated output width, strength by tone, channel correlation, seed and application order | Inspect flat shadow, midtone and highlight patches at phone size and at 100%. |
| Scene | Crop, focal subject, protected areas, paths and masks | Change the subject. Redraw only the masks and paths that follow its geometry. |
| Motion | Particle distribution, timing, static fallback and reference still | Compare the same frame with the overlay off, static and animated. |
| Output | Lossless master, export profile, dimensions, codec, quality and reference render | Reopen the delivery file and check gradients, grain and text contrast. |

[RawTherapee's HaldCLUT guide](https://rawpedia.pixls.us/film_simulation/) explains how to pass an identity color chart through a grade. Each input RGB triplet maps to one output triplet. A LUT cannot know whether a pixel borders a lamp. Disable local effects, grain, sharpening and automatic adjustments when baking it. Compare the LUT against the original color steps on a separate photograph.

[Dehancer's account of halation](https://www.dehancer.com/learn/articles/halation-in-dehancer) distinguishes reddish exposure around bright edges from broader optical bloom. Keep the blue and lilac directional streaks in Moth as a separate creative effect. Adding a red fringe by default would change the reference.

[Newson et al., 2017](https://doi.org/10.5201/ipol.2017.192) model film grain at arbitrary resolution using Monte Carlo rendering. For a simpler studio test, measure the standard deviation and spatial autocorrelation of flat patches at a fixed size. The first describes strength and the second helps distinguish fine noise from clusters. Texture in a wing or JPEG artifacts can bias both. Do not infer a film speed from these measurements.

## Transfer test (proposed)

1. Prepare a neutral ramp, saturated patches, a bright point, a hard edge and three flat gray fields. Keep an ungraded copy. For rendered inputs use a documented sRGB pipeline. For exposure tests scale linear RGB by 0.5, 1 and 2 before grading. This cannot recover clipped source detail.
2. Develop one rainy window scene. Save successive renders after color, optical effects, grain and shimmer. Export a static background for offline use. Keep the card, typography and note outside the processing chain.
3. Freeze the recipe. Apply it to water in daylight and birds at dusk. Record every per-scene adjustment. If hue curves need retuning, version the recipe and repeat both tests.
4. Shuffle unlabelled results with alternate grades of the same scenes. Ask which images belong together and why. If only wings or sparkles link them, repeat with the overlay disabled. Record which cues survive.
5. Check the actual Desk at 320, 390 and 430 CSS pixels with both light treatments and reduced motion. Follow DS-18 and TS-08. Test a pale and a dark card. Keep the look independent of deck assignment until reviewed.

A successful trial yields a versioned recipe, test inputs, intermediate renders and a held-out scene that still belongs to the series. No new runtime renderer or deck-specific default is assumed.
