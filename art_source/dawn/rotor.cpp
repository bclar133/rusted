// Fixed-camera turbine renderer. Axis points right and towards the viewer.
// All vertices turn in 3D. Surface pigments travel with the metal, lighting doesn't.
#include <bits/stdc++.h>
using namespace std;
constexpr double pi=M_PI,tw=2*pi, c=.493, s=.87003;
struct V {double x,y,z;
 V operator+(V q)const{return {x+q.x,y+q.y,z+q.z};}
 V operator-(V q)const{return {x-q.x,y-q.y,z-q.z};}
 V operator*(double n)const{return {x*n,y*n,z*n};}
 double dot(V b)const{return x*b.x+y*b.y+z*b.z;}
 V cross(V b){return {y*b.z-z*b.y,z*b.x-x*b.z,x*b.y-y*b.x};}
 V unit(){return *this*(1/sqrt(dot(*this)+1e-24));}
 V tr(double a)const{double u=x*cos(a)-y*sin(a); return {c*u+s*z,x*sin(a)+y*cos(a),-s*u+c*z};}
};
double sat(double x){return max(0.,min(1.,x));}
double hash1(int x,int y){unsigned t=unsigned(x)*993287u+unsigned(y)*873719u;t=(t^(t>>15))*0x85ebca6bu;t=(t^(t>>13))*0xc2b2ae35u;return double(t^(t>>16))/4294967295.;}
double n2(double x,double y){int i=floor(x),j=floor(y);double a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);return (1-b)*((1-a)*hash1(i,j)+a*hash1(i+1,j))+b*((1-a)*hash1(i,j+1)+a*hash1(i+1,j+1));}
V mix(V a,V b,double t){return a+(b-a)*t;}
V metal(double u,double v,int mat){
 double stain=.41*n2(u*8,v*9)+.28*n2(u*18,v*21)+.19*n2(u*44,v*52)+.12*n2(u*98,v*100);
 double fleck=n2(u*260,v*240);double grain=.84+.3*fleck;
 double paint=sat((stain+(fleck-.5)*.10-(mat==2?.51:.43))*20);
 V copper=mix({93,43,22},{239,145,64},sat((.79-stain)*1.9));
 V body=mix(copper,mix({59,108,106},{118,166,137},stain),paint);
 if(mat==1)body=mix(copper,V{233,163,83},.66);
 if(mat==3)body=V{59,52,37};
 if(mat==4)body=mix({243,205,121},body,sat((stain-.54)*15));
 return body*grain;
}
V cyl(double r,double a,double z){return {r*cos(a),r*sin(a),z};}
struct Pt{V p,n,col;double ao;}; struct Grid{int m,n,rep;vector<Pt> pts;};vector<Grid> body;
template<typename F,typename C>void patch(int m,int n,int rep,F f,C col,double flip=1){
 Grid g{m,n,rep,{}};
 for(int i=0;i<=m;i++)for(int j=0;j<=n;j++){
 double u=1.*i/m,v=1.*j/n,e=.0001; V p=f(u,v);V a=f(u+e,v)-f(u-e,v),b=f(u,v+e)-f(u,v-e); V normal=a.cross(b).unit()*flip; auto [color,ao]=col(u,v,p);g.pts.push_back({p,normal,color,ao});}
 body.push_back(move(g));}
void lathe(double r1,double z1,double r2,double z2,int mat){
 patch(max(2,int(hypot(r2-r1,z2-z1)*300)),394,1,[&](double u,double v){return cyl(r1+u*(r2-r1),v*tw,z1+(z2-z1)*u);},[&](double u,double v,V p){return pair{metal(p.x+p.z,p.y+1,mat),.72+.24*sat(6*min(u,1-u))};},-1);
}
void bolt(double r,double z,double radius,int number){
 patch(9,18,number,[&](double u,double v){return V{r,0,z}+cyl(radius*(.15+.85*cos(u*1.57)),tw*v,radius*.68*sin(u*1.57));},[&](double u,double v,V p){return pair{metal(p.x*2,p.y+4,1),.72+u*.34};},-1);}
void model(){
 // Twisted swept vanes with curled, rolled edges and a worn identification stripe.
 auto blade=[](double u,double v){double r=.206+.803*u-.026*pow(v*2-1,4)*pow(u,7);
 double a=.72*pow(u-.15,2)+.05*u+(v-.5)*(.86-u*.15); double z=-.105+(.14+.072*u)*(v-.5)+.09*sin(pi*v)*(.42+.58*u)+.03*u;
 return cyl(r,a,z);};
 patch(202,126,10,blade,[](double u,double v,V p){
 bool stripe=(u>.793&&u<.835)||(u>.857&&u<.872);
 V col=metal(u+.18*sin(v*2),v*(.38+.5*u),stripe?4:0);
 if(v>.973||v<.014||u>.991)col=metal(u,v,1);
 double occl=(.32+.75*sqrt(sat(v*1.4)))*(.5+.5*sat((1.-u)*8))*(.42+.58*sat(u*6));
 return pair{col,occl};});
 patch(155,4,10,[&](double u,double v){return blade(u,1)-V{0,0,v*.017};},[](double u,double v,V p){return pair{V{157,88,39},.45+v*.25};});
 // Turned hub profile, alternating bronze trims and old verdigris.
 vector<array<double,3>> prof={{.299,-.20,2},{.308,.016,1},{.31,.025,1},{.30,.032,1},{.247,.032,2},{.24,.033,3},{.236,.045,1},{.23,.06,1},{.213,.06,2},{.204,.091,2},{.17,.131,0},{.159,.144,1},{.159,.156,1},{.153,.161,1},{.123,.161,3},{.119,.174,1},{.115,.187,1},{.098,.193,2},{.086,.194,3},{.083,.202,1},{.077,.207,1},{.046,.21,2},{.039,.21,1},{.038,.218,1},{0,.22,2}};
 for(int i=1;i<prof.size();i++)lathe(prof[i-1][0],prof[i-1][1],prof[i][0],prof[i][1],prof[i][2]);
 bolt(.276,.033,.014,20);bolt(.135,.162,.010,10);bolt(.062,.209,.006,10);
}
struct Px{V p,col;};
struct View{
 int h,w;vector<float> depth;vector<unsigned char> rgb;
 View(int h):h(h),w(h*3/5),depth(h*w,-99),rgb(h*w*4,0){}
 void tri(Px a,Px b,Px d){
 V u=b.p-a.p,v=d.p-a.p;double det=u.x*v.y-u.y*v.x;if(abs(det)<1e-8)return;double k=1/det;
 int x0=max(0,int(ceil(min({a.p.x,b.p.x,d.p.x})))),x1=min(w-1,int(max({a.p.x,b.p.x,d.p.x})));
 int y0=max(0,int(ceil(min({a.p.y,b.p.y,d.p.y})))),y1=min(h-1,int(max({a.p.y,b.p.y,d.p.y})));
 for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){
  double A=((x-a.p.x)*v.y-(y-a.p.y)*v.x)*k,B=((y-a.p.y)*u.x-(x-a.p.x)*u.y)*k;
  if(A<-.0001||B<-.0001||A+B>1.0001)continue;double z=a.p.z+u.z*A+v.z*B;int id=y*w+x;if(z<depth[id])continue;depth[id]=z;V p=a.col*(1-A-B)+b.col*A+d.col*B;
  rgb[id*4]=clamp(int(p.x),0,255);rgb[id*4+1]=clamp(int(p.y),0,255);rgb[id*4+2]=clamp(int(p.z),0,255);rgb[id*4+3]=255;
 }}
 void draw(double angle){
 V light=V{.55,-.83,.37}.unit(),half=(light+V{0,0,1}).unit(),bounce=V{-.6,.65,.39}.unit();
 for(auto &g:body)for(int j=0;j<g.rep;j++){double a=angle+j*tw/g.rep;int width=g.n+1;vector<Px> row(width),prev(width);
 for(int i=0;i<=g.m;++i){for(int l=0;l<width;l++){
  const Pt &q=g.pts[i*width+l];V p=q.p.tr(a),n=q.n.tr(a);if(n.z<0)n=n*-1;
  double N=sat(n.dot(light)),sp=pow(sat(n.dot(half)),32),B=sat(n.dot(bounce)),edge=pow(1-n.z,4);
  double sky=.52+.48*sat(.4+p.x*1.2-.7*p.y);double direct=(.11+1.10*N)*sky;
  auto col=q.col*direct+V{13,32,36}+V{25,48,45}*B+V{239,183,90}*(sp*sky*.84+edge*N*.33);
  col=col*q.ao+V{9,14,14};row[l]={{w*.5+p.x*h*.48,h*.5+p.y*h*.48,p.z},col};
  if(i&&l){tri(row[l-1],row[l],prev[l]);tri(row[l-1],prev[l],prev[l-1]);}
 }swap(prev,row);}}}
};
int main(int argc,char**argv){model();int h=atoi(argv[1]),len=atoi(argv[2]);string prefix=argv[3];
#pragma omp parallel for schedule(dynamic)
 for(int i=0;i<len;i++){View v(h);v.draw(tw*i/(len*10));ofstream f(prefix+to_string(i)+".rgba",ios::binary);f.write((char*)v.rgb.data(),v.rgb.size());}}

