#!/bin/bash
cd "$(dirname "$0")"; while kill -0 $1 2>/dev/null; do sleep 5; done
./queue.sh "5:hk_lore_05_receptacles 6:hk_lore_06_reveurs 7:hk_lore_07_chute 8:hk_lore_08_retour 9:hk_lore_09_fins 10:hk_lore_10_dieux_caches 2:hk_lore_02_avant_hallownest"
echo ALLDONE
