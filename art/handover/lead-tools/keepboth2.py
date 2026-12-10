import re,sys
for p in sys.argv[1:]:
  s=open(p).read()
  sep='' if p.endswith('.md') else '\n'
  s,n=re.subn(r'<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n',lambda m:m.group(1)+sep+m.group(2),s,flags=re.S)
  open(p,'w').write(s);print(p,'resolved',n)
