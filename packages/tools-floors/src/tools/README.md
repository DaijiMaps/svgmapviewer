```mermaid
flowchart LR
  Author --> map.svg*
  Author --> names-XXX.txt*
  Author --> split-patterns.txt*
  Author --> address-to-number.csv*
  map.svg* -- Inkscape (resolve_shops) --> origin.json
  map.svg* -- Inkscape (resolve_shops) --> viewbox.json
  map.svg* -- Inkscape (resolve_shops) --> bbox.json
  map.svg* -- Inkscape (resolve_shops) --> floors.json
  map.svg* -- Inkscape (resolve_shops) --> floors-addresses-XXX.json
  floors.json -- gen_names --> floors-names-XXX.json
  address-to-number.csv* -- gen_names --> floors-names-XXX.json
  names-XXX.txt* -- gen_labels --> .labels-XXX.json
  split-patterns.txt* -- gen_labels --> .labels-XXX.json
  names-XXX.txt* -- gen_labels (nowrap) --> .labels-nowrap-XXX.json
  split-patterns.txt* -- gen_labels (nowrap) --> .labels-nowrap-XXX.json
  .labels-XXX.json -- resolve_labels --> floors-labels-XXX.json
  floors-addresses-XXX.json -- resolve_labels --> floors-labels-XXX.json
  floors-names-XXX.json -- resolve_labels --> floors-labels-XXX.json
  floors-addresses-XXX.json -- collect_floors --> astro-addresses.json
  floors.json -- collect_floors --> astro-addresses.json
  floors-names-XXX.json -- collect_floors --> astro-names.json
  floors.json -- collect_floors --> astro-names.json
  astro-addresses.json -- Astro --> App
  astro-names.json -- Astro --> App
  floors-labels-XXX.json -- Astro --> App
  viewbox.json -- Astro --> App
  bbox.json -- Astro --> App

```
