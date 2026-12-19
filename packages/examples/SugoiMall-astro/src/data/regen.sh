. ./config.sh

#python='python3'
python='uv run'

$python gen-names.py $prefix
for f in names-*.txt; do
  floor=$f
  floor=${floor%.txt}
  floor=${floor#names-}
  $python gen-labels.py $f $prefix -f 16 >labels-${floor}.txt
  $python gen-labels.py $f $prefix -f 16 -j >labels-${floor}.json
  $python gen-labels.py $f $prefix -f 16 -w >labels-nowrap-${floor}.txt
  $python gen-labels.py $f $prefix -f 16 -j -w >labels-nowrap-${floor}.json
  $python resolve-labels.py $prefix ${floor} $radius
done
$python split-floors.py
$python collect-floors.py $prefix
