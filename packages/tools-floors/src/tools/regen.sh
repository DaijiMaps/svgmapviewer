. ./config.sh

run='pnpm exec'

$run resolve_shops map.svg >/dev/null

$run gen_names $prefix
for f in names-*.txt; do
  # "names-1F.txt" -> "1F"
  floor=$f
  floor=${floor%.txt}
  floor=${floor#names-}

  #$run gen_labels $f $prefix -f 16 -o .labels-${floor}.txt
  $run gen_labels $f $prefix -f 16 -j -o .labels-${floor}.json
  #$run gen_labels $f $prefix -f 16 -w -o .labels-nowrap-${floor}.txt
  $run gen_labels $f $prefix -f 16 -j -w -o .labels-nowrap-${floor}.json

  $run resolve_labels $prefix ${floor} $radius
  $run gen_labels_svg ${floor} -o floor-labels-${floor}.svg
done
$run collect_floors $prefix

$run oxfmt .
