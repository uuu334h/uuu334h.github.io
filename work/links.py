import sys,re,subprocess,concurrent.futures as cf
L=[l.rstrip('\n').split('|') for l in open(sys.argv[1],encoding='utf-8') if '|http' in l]
def chk(p):
    u=p[1]
    r=subprocess.run(['curl','-sS','-L','-m','25','-o','/dev/null','-w','%{http_code} %{content_type} %{url_effective}','-A','Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',u],capture_output=True,text=True)
    return p[0],u,r.stdout.strip() or r.stderr.strip()[:120]
with cf.ThreadPoolExecutor(6) as ex:
    for a in ex.map(chk,L): print(' | '.join(a))
