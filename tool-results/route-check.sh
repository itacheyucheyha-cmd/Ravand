#!/bin/bash
CHROME="C:/Program Files/Google/Chrome/Application/chrome.exe"
for r in "" "shop" "services" "request" "knowledge" "projects" "rnd" "team" "training" "about" "contact" "track" "cart" "checkout" "auth" "portal" "console" "notfound"; do
  url="http://localhost:3000/#/$r"
  out="tool-results/dom-${r:-home}.html"
  "$CHROME" --headless=new --disable-gpu --virtual-time-budget=9000 --dump-dom "$url" > "$out" 2>/dev/null
  txt=$(sed -e 's/<script[^>]*>.*<\/script>//g' -e 's/<[^>]*>/ /g' "$out" | tr -s ' \n' ' ' | wc -c)
  echo "/#/${r}  dom=$(wc -c < "$out")B  text=${txt}B"
done
