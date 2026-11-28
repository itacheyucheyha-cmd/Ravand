import json, os
d = json.load(open(r"G:\ravand\eslint.json", encoding="utf-8"))
for x in d:
    for m in x["messages"]:
        rel = os.path.relpath(x["filePath"], r"G:\ravand")
        print(f"{rel}:{m['line']}  {m['ruleId']}  {m['message'][:110]}")
