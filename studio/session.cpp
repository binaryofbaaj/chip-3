// Render one score to interleaved stereo f32. See README for the encoder command.
#include <cmath>
#include <cstdio>
#include <vector>
#include <algorithm>
#include <cstdlib>
using namespace std;
const int S=32000;
const double tau=6.28318530718;
double beat;
int song,N;
double rnd(){return rand()/(RAND_MAX+1.);}
struct Frame{float l,r;};
vector<Frame> tape,drums;
vector<float> duck;
void voice(int type,double when,double length,int key,double vol,double pan=0){
    double f=440*pow(2.,(key-69)/12.),p=0,lp=0,last=0;
    int start=int(S*(.06+when*beat));
    double dur=length*beat;
    for(int j=0;j<S*(dur+.42)&&start+j<N;j++){
        int i=start+j;
        double t=j/double(S),z=0,env=min(1.,t*125)*exp(-max(0.,t-dur)*16);
        p+=tau*f/S*(1+.0019*sin(4.1*i/S)+.0007*sin(29.*i/S));
        if(type==0){ // tine piano
            z=(sin(p+.45*sin(p*2)*exp(-5*t))+.19*sin(p*1.003)+.12*sin(p*2.003)*exp(-2*t)+.065*sin(p*7.01)*exp(-11*t))*exp(-1.12*t);
        }else if(type==1){ // bass
            z=tanh(1.45*sin(p)+.32*sin(2*p)+.13*sin(3*p)*exp(-4*t))*exp(-.67*t);
        }else if(type==2){ // melody
            double q=p+.02*sin(t*31);
            z=(sin(q)+.32*sin(q*2.002)*exp(-3*t)+.15*sin(q*3.001)*exp(-6*t)+.18*sin(q*(song==1?4.99:1.006))*exp(-3*t))*exp(-(song==2?1.24:1.96)*t);
        }else if(type==3){ // slow strings
            z=(sin(p*.996)+sin(p*1.005)+.22*sin(2*p))*.5*(1-exp(-4*t));
        }else{
            double noise=rnd()*2-1;
            lp+=.39*(noise-lp);
            if(type==4){
                z=sin(tau*(48*t+2.5*(1-exp(-42*t))))*exp(-10*t)+.19*lp*exp(-110*t);
                duck[i]=min<double>(duck[i],1-.32*exp(-11*t));
            }
            if(type==5) z=(lp*.97*exp(-19*t)+.27*sin(tau*183*t)*exp(-32*t)+.1*sin(tau*337*t)*exp(-35*t));
            if(type==6) z=(noise-last)*exp(-t/dur);
            last=noise;
            env=min(1.,t*1800)*exp(-max(0.,t-dur*5)*28);
        }
        Frame& a=(type<4?tape:drums)[i];
        a.l+=z*env*vol*(1-pan); a.r+=z*env*vol*(1+pan);
    }
}
// bass and upper voicings
int harmony[][5]={
 {41,57,60,64,67},{40,55,59,62,67},{38,53,57,60,64},{43,53,57,59,64},
 {36,52,55,59,62},{33,55,59,60,64},{34,53,57,60,65},{45,55,59,60,64},
 {37,53,56,60,63},{36,51,55,58,63},{34,49,53,56,60},{39,49,53,55,60},
 {32,51,55,58,60},{41,51,55,56,60},{42,53,58,61,65},{43,53,58,62,65}
};
int progress[][8]={{0,1,5,5,2,3,4,7},{8,9,10,11,12,13,14,11},{5,1,0,4,2,7,6,3},{2,15,4,0,6,0,1,5}};
int motifs[][16]={{69,72,76,74,71,67,64,67,72,71,69,64,62,64,67,64},
 {72,68,65,63,67,70,75,72,68,65,61,60,63,65,67,70},
 {76,79,76,72,71,67,71,74,72,69,64,67,64,62,59,60},
 {65,69,72,76,77,74,70,65,67,71,74,76,72,69,67,64}};
int main(int argc,char** argv){
 song=atoi(argv[1]); srand(43+song);
 int tempos[]={76,84,68,81};
 beat=60./tempos[song]; N=S*(beat*160+3);
 tape.resize(N); drums.resize(N); duck.assign(N,1);
 for(int b=0;b<40;b++){
    int *h=harmony[progress[song][b%8]];
    double a=4*b;
    bool soft=b<4||b>=36||(b>=20&&b<24);
    for(int k=1;k<5;k++){
        double pan=(k-2.5)*.22;
        voice(0,a+.014*k,2.4,h[k],.093+rnd()*.025,pan);
        if(b%3!=1)voice(0,a+(song==1?2.1:2.64)+.01*k,.72,h[k],.057,-pan);
        if(b>=8&&b<36)voice(3,a,3.86,h[k],.028,-pan);
        if(song==2||b%8==6)voice(2,a+.5*k+.06*(k%2),.6,h[k]+12,.042,pan);
    }
    if(b>=2&&b<38){
        voice(1,a,1.45,h[0],.282);
        voice(1,a+(b%2?1.6:2.08),.85,h[0]+(b%3==2?7:0),.24);
        if(b%2)voice(1,a+3.54,.31,h[0]+12,.16);
    }
    if(!soft){
        voice(4,a,.4,36,.64);
        voice(4,a+(b%2?2.58:1.59),.4,36,.51);
        if(b%2==0)voice(4,a+2.11,.4,36,.44);
        if(b%4==3)voice(4,a+3.58,.4,36,.33);
        for(double s:{1.04,3.055})voice(5,a+s,.2,50,.48,.05);
        if(b%3==0)voice(5,a+2.8,.13,50,.14,-.24);
        for(int j=0;j<8;j++)
            voice(6,a+j*.5+(j%2?.067:0)+rnd()*.025,(j==7&&b%2?.083:.027),65,(j%2?.041:.066)+rnd()*.016,-.21);
    }
    if((b>=4&&b<20)||(b>=24&&b<36)){
        double rhythm[]={.05,.62,1.56,2.58};
        for(int k=0;k<4;k++){
            if((b%4==3&&k>1)||(b%4==0&&k==0)||(b%3==0&&k==2))continue;
            int lead=b%8<4?motifs[song][b%4*4+k]:h[1+(k+b)%4]+12;
            if(b>=24&&k==1)lead=h[3]+12;
            voice(2,a+rhythm[k]+(song==1?.32:0),k==3?1.18:.65,lead,.103+rnd()*.034,.11);
        }
    }
 }
 // Diffuse stereo delay, vinyl noise, bus saturation
 double hiss=0,click=0,L=0,R=0;
 for(int i=0;i<N;i++){
    auto &x=tape[i];
    if(i>S*beat*.75){
        auto y=tape[i-int(S*beat*.75)];
        x.l+=y.r*.19; x.r+=y.l*.17;
    }
    for(int d:{1279,1867,2539,3527})if(i>d){
        x.l+=.137*tape[i-d].r; x.r+=.135*tape[i-d].l;
    }
    if(rnd()<.00016)click=rnd()*.048;
    click*=.95; hiss+=.36*((rnd()-.5)*(.012+click)-hiss);
    double fade=min(1.,(N-i)/double(S*4));
    L+=.69*((x.l*duck[i]+drums[i].l+hiss)-L);
    R+=.69*((x.r*duck[i]+drums[i].r+hiss)-R);
    x.l=.91*tanh(L*1.23)*fade; x.r=.91*tanh(R*1.23)*fade;
 }
 fwrite(tape.data(),sizeof(Frame),N,stdout);
}
