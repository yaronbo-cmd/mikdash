# וקטורי בדיקה ל־PCG32 (XSH-RR 64/32, המימוש התקני של O'Neill) כפי שמוגדר ב־9.2 באפיון: state = W, stream = 0x77656174.
M=(1<<64)-1
class PCG32:
    def __init__(s,initstate,initseq):
        s.state=0; s.inc=((initseq<<1)|1)&M; s.next(); s.state=(s.state+initstate)&M; s.next()
    def next(s):
        old=s.state; s.state=(old*6364136223846793005+s.inc)&M
        xs=(((old>>18)^old)>>27)&0xFFFFFFFF; rot=old>>59
        return ((xs>>rot)|(xs<<((-rot)&31)))&0xFFFFFFFF
for W in (0,1,8208,8209,10000):
    out=PCG32(W,0x77656174).next(); r=out%10000
    print(f'W={W}: פלט ראשון={out} (0x{out:08x}) r={r} | גשם בסיכוי 10%: {r<1000} | 30%: {r<3000}')
# בדיקת שפיות מול וקטור ידוע של המימוש התקני (pcg32_srandom(42, 54) → 0xa15c02b7)
g=PCG32(42,54); assert g.next()==0xa15c02b7
assert [PCG32(W,0x77656174).next()%10000 for W in (0,1,8208,8209,10000)]==[3514,2067,5558,8761,6161]
print("OK pcg_vectors")
