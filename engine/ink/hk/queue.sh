#!/bin/bash
# queue.sh "N:nom N:nom ..." → rend les épisodes l'un après l'autre
cd "$(dirname "$0")"; for it in $1; do n=${it%%:*}; nm=${it#*:}; ./make.sh $n $nm > render_$n.log 2>&1; echo "ep $n -> $(tail -1 render_$n.log)"; done
