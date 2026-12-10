import json,subprocess,sys
allc=[];n=1
while True:
    r=json.loads(subprocess.check_output(['gh','api',f'repos/calvinv1993-web/stonetree/issues/15/comments?per_page=100&page={n}']))
    allc+=r
    if len(r)<100: break
    n+=1
json.dump(allc,open(sys.argv[1],'w'));print(len(allc))
