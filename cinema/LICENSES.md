# Phase 2.7 third-party materials

## Three.js

The browser module in [vendor/three.js](vendor/three.js) is the unmodified
`build/three.module.min.js` from [three 0.170.0](https://registry.npmjs.org/three/-/three-0.170.0.tgz).
Copyright 2010–2024 Three.js authors. Distributed under the [MIT license](vendor/THREE-LICENSE.txt).
Keep the copyright and license notice when redistributing the software.
MIT allows commercial use.

## MakeHuman HM08 anatomy

The head and hand data in `assets/chief.json` and `assets/clerk.json`
are derived from these four files at MakeHuman revision
`a8bc2d54ff0ac92e78ff71431b1023eda42bf482`. Each source file carries an explicit
September 2020 CC0 release. The downloaded files were compared with this revision.

- [base.obj](https://github.com/makehumancommunity/makehuman/blob/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/makehuman/data/3dobjs/base.obj)
- [caucasian-male-old.target](https://github.com/makehumancommunity/makehuman/blob/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/makehuman/data/targets/macrodetails/caucasian-male-old.target)
- [caucasian-male-young.target](https://github.com/makehumancommunity/makehuman/blob/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/makehuman/data/targets/macrodetails/caucasian-male-young.target)
- [african-male-young.target](https://github.com/makehumancommunity/makehuman/blob/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/makehuman/data/targets/macrodetails/african-male-young.target)

Credits in the sources include Manuel Bastioni, Data Collection AB, Joel Palmius and Jonas Hauquier.
[MakeHuman asset terms](https://github.com/makehumancommunity/makehuman/blob/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/LICENSE.md)
and [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/legalcode)
permit modification and commercial use, including rendered films. No
MakeHuman application code is distributed here.

Costumes, gesture tracks, station, signs, props, animation logic and shading
were made for this project. Signage uses browser generic font families.
The WebP cache is rendered from the same scene. No external motion,
image, AI model, voice, font or music files were added. This review covers
Phase 2.7 dependencies only. Earlier narration dependencies are unchanged.
