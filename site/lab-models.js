// All rates and timings are illustrative inputs, not hardware benchmarks.
const fmt = (value, digits = 3) => Number(value.toFixed(digits)).toLocaleString('en-US');
const mean = xs => xs.reduce((a, b) => a + b, 0) / xs.length;
const sum = xs => xs.reduce((a, b) => a + b, 0);
const pct = x => x == null ? '—' : fmt(x * 100, 1) + '%';
const ratio = (a, b) => b ? a / b : null;
const seq = n => Array.from({length:n}, (_, i) => i);
const slider = (key, label, min, max, step, value, unit = '') => ({key, label, min, max, step, value, unit});
const picker = (key, label, choices, value = choices[0]) => ({key, label, choices, value});
const fields = (...rows) => rows;
const blue = '#315fd4', orange = '#d94b19', green = '#168051', gray = '#a3a7af';
const bar = (label, value, color = blue, display = fmt(value)) => ({label, value, color, display});

function evaluation({error, threshold}) {
  const errors = [-1, 0, 2, -1, error];
  const mae = mean(errors.map(Math.abs)), mse = mean(errors.map(x => x*x));
  const positives = [.96, .83, .73, .52, .28], negatives = [.78, .54, .37, .22, .09];
  function classify(cut) {
    const tp = positives.filter(s => s >= cut).length, fp = negatives.filter(s => s >= cut).length;
    const fn = positives.length - tp, tn = negatives.length - fp;
    return {tp, fp, fn, tn, point:[fp / negatives.length, tp / positives.length]};
  }
  const {tp, fp, fn, tn, point} = classify(threshold);
  const roc = [ [0,0], ...positives.concat(negatives).sort((a,b) => b-a).map(cut => classify(cut).point) ];
  const auc = sum(roc.slice(1).map(([x,y], i) => (x - roc[i][0]) * (y + roc[i][1]) / 2));
  return {
    metrics:fields(['MAE',fmt(mae)],['MSE',fmt(mse)],['RMSE',fmt(Math.sqrt(mse))],
      ['Precision',pct(ratio(tp,tp+fp))],['Recall',pct(ratio(tp,tp+fn))],['F1',pct(2*tp/(2*tp+fp+fn))],['ROC AUC',fmt(auc)]),
    charts:[
      {title:'회귀 오차 · 예측 − 정답', bars:errors.map((x,i)=>bar('표본 '+(i+1),x,x<0?orange:blue))},
      {title:'분류 · 점수 ≥ '+fmt(threshold), matrix:[[tp,fn],[fp,tn]]},
      {title:'ROC · 주황색 점이 현재 임계값', plot:[{points:[[0,0],[1,1]],color:gray},{points:roc,color:blue},{points:[point],color:orange}], x:'FPR', y:'TPR', bounds:[0,1,0,1]}
    ],
    formula:'MAE = 평균 |e|    MSE = 평균 e²    RMSE = √MSE\nPrecision = TP / (TP + FP)    Recall = TP / (TP + FN)\nF1 = 2TP / (2TP + FP + FN)    FPR = FP / (FP + TN)',
    insight:'마지막 오차를 키워 제곱 손실의 민감도를 비교하세요. 분류 점수는 고정되어 있어 임계값이 바뀌면 ROC 위의 점만 움직입니다. 양성 예측이 없으면 Precision은 정의되지 않습니다.'
  };
}

// Nearest representable finite value with ties rounded to an even mantissa.
function roundEven(x) {
  const lo = Math.floor(x);
  if (x - lo === .5) return lo + lo % 2;
  return Math.round(x);
}
const formats = {
  INT8: [127,0,0], 'FP8 E4M3': [448,3,-6], 'FP8 E5M2': [57344,2,-14],
  BF16: [(2-2**-7)*2**127,7,-126]
};
function quantize(x, format, clip) {
  const [limit, fraction, minExp] = formats[format];
  const scale = format === 'BF16' ? 1 : clip / limit;
  const clipped = Math.max(-clip, Math.min(clip,x));
  const raw = Math.abs(clipped) / scale;
  const step = fraction ? 2**(Math.max(minExp, Math.floor(Math.log2(raw))) - fraction) : 1;
  const encoded = Math.sign(clipped)*Math.min(limit,roundEven(raw/step)*step);
  return {clipped, encoded, restored:encoded*scale, scale};
}
function quantization({format,clip,outlier}) {
  const data = [-1.37,-.23,.08,.73,1.19,2.31,outlier];
  const rows = data.map(x=>quantize(x,format,clip));
  const rms = fn => Math.sqrt(mean(rows.map((r,i)=>fn(r,data[i])**2)));
  return {
    metrics:fields(['Scale',rows[0].scale.toPrecision(5)],['잘린 값',rows.filter((r,i)=>r.clipped!==data[i]).length+'개'],
      ['Clipping RMSE',fmt(rms((r,x)=>r.clipped-x),5)],['반올림 RMSE',fmt(rms(r=>r.restored-r.clipped),5)],['전체 RMSE',fmt(rms((r,x)=>r.restored-x),5)]),
    charts:[{title:'원본 → 복원 · 주황색은 범위 초과',bars:rows.map((r,i)=>bar(fmt(data[i]),r.restored,r.clipped!==data[i]?orange:blue,fmt(r.restored,5)))},
      {title:'값별 오차',table:[['원본 x','clip(x)','저장값 q','복원값','절대 오차'],...rows.map((r,i)=>[data[i],r.clipped,r.encoded,r.restored,Math.abs(r.restored-data[i])].map(x=>fmt(x,6)))]}],
    formula:'s = clip / maxFinite    q = round_format(clip(x, −c, c) / s)    x̂ = s × q\nINT8 ±127 · E4M3 ±448 · E5M2 ±57,344 · BF16은 s = 1',
    insight:'대칭 양자화에서 c는 클리핑 한계입니다. 작은 c는 이상치를 자르지만 작은 값의 표현을 개선할 수 있습니다. 두 오차는 같은 샘플에 겹칠 수 있어 RMSE를 단순히 더하지 않습니다. BF16에는 비교를 위해 선택한 클리핑만 적용합니다.'
  };
}
function percentile(values, p) {
  return [...values].sort((a,b)=>a-b)[Math.ceil(p*values.length)-1];
}
function systems({batch,arrival,tail}) {
  const times = [], spans = [];
  let end = 0;
  for(let i=0; i<100; i+=batch) {
    const count = Math.min(100-i,batch), ready = (i+count-1)*arrival;
    const start = Math.max(end,ready);
    end = start + 5 + count*1.4 + (i<=93 && i+count>93 ? tail : 0);
    for(let j=0;j<count;j++) times.push(end-(i+j)*arrival);
    spans.push([start,end]);
  }
  const percentiles = [.5,.95,.99].map(p=>percentile(times,p));
  return {
    metrics:fields(['처리량',fmt(100000/end,1)+' req/s'],['평균 지연',fmt(mean(times),1)+' ms'],
      ...percentiles.map((v,i)=>[['P50','P95','P99'][i],fmt(v,1)+' ms'])),
    charts:[{title:'요청별 지연 · 도착 순서',plot:[{points:times.map((y,i)=>[i+1,y]),color:blue}],x:'요청 번호',y:'ms',bounds:[1,100,0,Math.max(...times)*1.1]},
      {title:'배치별 실행 시간 · 시작–종료',bars:spans.slice(0,6).map(([start,end],i)=>bar('배치 '+(i+1),end-start,blue,fmt(start,1)+'–'+fmt(end,1)+' ms'))}],
    formula:'지연 = 완료 시각 − 도착 시각    처리량 = 100 / 전체 시간(초)\nPp = 정렬한 지연 중 ⌈p × 100⌉번째 값 (p는 0~1)',
    insight:'요청 100개가 일정 간격으로 도착합니다. 하나의 서버가 배치가 찰 때까지 기다린 뒤 5 + 1.4 × 배치 크기(ms)만큼 실행합니다. 94번째 요청을 포함한 배치에만 추가 지연을 넣습니다. 큰 배치가 처리량을 높여도 대기 시간은 길어질 수 있습니다.'
  };
}
function scheduleRequests(continuous, slots) {
  const lengths = [2,6,3,5,2,4,1,3];
  const timeline = lengths.map(()=>[]);
  let next = 0, active = [], step = 0;
  while(next < lengths.length || active.length) {
    if(continuous || active.length === 0) {
      while(active.length < slots && next < lengths.length) active.push(next++);
    }
    for (const i of active) timeline[i][step] = timeline[i].filter(Boolean).length ? 'D' : 'P';
    active = active.filter(i=>timeline[i].filter(Boolean).length <= lengths[i]);
    step++;
  }
  return {timeline, step, utilization:sum(lengths.map(n=>n+1))/(step*slots)};
}
function inference({prompt,output,heads,slots,mode}) {
  const bytes = 2*32*heads*128*2*(prompt+output);
  const {timeline,step,utilization} = scheduleRequests(mode==='Continuous',slots);
  return {
    metrics:fields(['Prefill',prompt+' 토큰'],['Decode',output-1+'회'],['요청당 KV',fmt(bytes/2**20,2)+' MiB'],['슬롯 전체 KV',fmt(slots*bytes/2**20,2)+' MiB'],['스케줄 길이',step+' 단계'],['슬롯 사용률',pct(utilization)]),
    charts:[{title:'요청 8개 · P = Prefill, D = Decode',timeline,step},
      {title:'KV 캐시 · 요청 1개',bars:[bar('입력',prompt,blue,prompt+' 토큰'),bar('생성 후',prompt+output,green,(prompt+output)+' 토큰')]}],
    formula:'KV bytes = 2 × 층 수 × KV 헤드 수 × 헤드 차원 × 원소 바이트 × 토큰 수',
    insight:'32층, 헤드 차원 128, BF16 2바이트를 가정합니다. Prefill에서 첫 토큰을 예측하고 나머지를 한 번에 하나씩 Decode합니다. 캐시 용량은 마지막 생성 토큰까지 저장할 수 있도록 잡습니다. 스케줄은 별도의 예시로 P와 D를 각각 한 단계로 세고, D 횟수는 요청마다 다릅니다. Continuous는 비는 슬롯을 즉시 채웁니다.'
  };
}
function probability({score,temp,confidence}) {
  const logits = [score,1,0], weights = logits.map(z=>Math.exp((z-Math.max(...logits))/temp));
  const probs = weights.map(x=>x/sum(weights)), target = [.7,.2,.1];
  const ce = -Math.log(probs[0]), kl = sum(target.map((p,i)=>p*Math.log(p/probs[i])));
  const bins = [[.3,.25],[.5,.55],[.7,.65],[confidence,.8]];
  const ece = mean(bins.map(([pred,actual])=>Math.abs(pred-actual)));
  return {
    metrics:fields(['정답 A 확률',pct(probs[0])],['Cross-entropy',fmt(ce)+' nat'],['KL(P ‖ Q)',fmt(kl)+' nat'],['ECE',pct(ece)]),
    charts:[{title:'Softmax · 정답 A',bars:probs.map((p,i)=>bar('ABC'[i],p,i===0?green:blue,pct(p)))},
      {title:'Calibration · 신뢰도와 실제 정답률',plot:[{points:[[0,0],[1,1]],color:gray},{points:bins,color:orange,dots:true}],bounds:[0,1,0,1],x:'신뢰도',y:'정답률'}],
    formula:'Qᵢ = exp(zᵢ/T) / Σ exp(zⱼ/T)    CE = −log Q(A)\nKL(P ‖ Q) = Σ Pᵢ log(Pᵢ / Qᵢ)    ECE = Σ (nᵦ/n) |accᵦ − confᵦ|',
    insight:'정답이 A인 한 표본의 CE와 기준 분포 P = (0.7, 0.2, 0.1)에 대한 KL을 비교합니다. 자연로그를 씁니다. 보정 그래프는 표본 수가 같은 별도 그룹 4개입니다. 마지막 그룹의 실제 정답률은 80%로 고정하고 신뢰도만 바꿉니다.'
  };
}
function statistics({n,level,complexity}) {
  let seed = 42;
  function random() {
    seed = (Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/2**32;
  }
  const data = seq(n).map(()=>Math.round(40+random()*30));
  const samples = seq(1000).map(()=>mean(seq(n).map(()=>data[Math.floor(random()*n)]))).sort((a,b)=>a-b);
  const alpha = (100-level)/200, low = samples[Math.floor(1000*alpha)], high = samples[Math.ceil(1000*(1-alpha))-1];
  const bias2 = 9/complexity, variance = .18*complexity**2;
  const bins = seq(12).map(()=>0), min = samples[0], span = samples.at(-1)-min || 1;
  for (const v of samples) bins[Math.min(11,Math.floor((v-min)/span*12))]++;
  return {
    metrics:fields(['표본 평균',fmt(mean(data),2)],['구간 하한',fmt(low,2)],['구간 상한',fmt(high,2)],['구간 폭',fmt(high-low,2)],['예상 MSE',fmt(bias2+variance+1,2)]),
    charts:[{title:'Bootstrap · 평균 1,000개',bars:bins.map((x,i)=>bar(fmt(min+span*(i+.5)/12,1),x,blue,x+'회'))},
      {title:'Bias–Variance · 설명용 모형',bars:[bar('Bias²',bias2,orange),bar('Variance',variance,blue),bar('Noise',1,gray)]}],
    formula:'신뢰구간 = 재표본 평균의 하위·상위 백분위수\nE[(ŷ − y)²] = Bias² + Variance + σ²',
    insight:'원래 표본에서 같은 크기로 복원 추출해 평균을 1,000번 구합니다. 구간은 백분위 방식이며 표본이 독립이라는 가정이 중요합니다. 별도의 편향·분산 예시는 복잡도 k에서 편향² = 9/k, 분산 = 0.18k², 잡음 = 1로 둡니다.'
  };
}
function robot({chunk,execute,shift,noise,weight}) {
  const horizon = 16, run = Math.min(chunk,execute);
  // Move in 1-D. The target jumps at tick 4; the controller only observes it when replanning.
  const path = [[0,0]], targets = [], updates = [];
  let x = 0, plan = [];
  for(let i=0;i<horizon;i++) {
    const target = i<4?8:8+shift;
    targets.push([i,target],[i+1,target]);
    if(i%run===0) {
      updates.push([i,x]);
      const increment = Math.min(1,Math.max(-1,(target-x)/chunk));
      plan = seq(chunk).map(()=>increment);
    }
    x += plan[i%run];
    path.push([i+1,x]);
  }
  const diffusion = seq(11).map(i=>[i, 1+noise/100*Math.cos(i*2.4)*(1-i/10)**2]);
  return {
    metrics:fields(['예측 길이',chunk+'단계'],['실행 길이',run+'단계'],['정책 호출',updates.length+'회'],['최종 위치 오차',fmt(Math.abs(x-8-shift))+' cm']),
    charts:[{title:'Action Chunking · 주황 목표, 파랑 손끝, 초록 재관측',plot:[{points:targets,color:orange},{points:path,color:blue},{points:updates,color:green,dots:true}],x:'단계',y:'cm',bounds:[0,16,-1,17]},
      {title:'BC · 위로 '+weight+'%, 아래로 '+(100-weight)+'%',bars:[bar('위로',1,green),bar('아래로',-1,blue),bar('평균',weight/50-1,orange)]},
      {title:'Diffusion Policy · 노이즈를 줄이는 예시',plot:[{points:diffusion,color:blue}],x:'제거 단계',y:'행동',bounds:[0,10,-.2,2.2]}],
    formula:'BC: min 평균 ‖π(o) − a‖²    Diffusion: A ∼ p(A | O)\n예측 K단계 → 앞의 min(K, 실행 길이)단계 실행 → 재관측',
    insight:'목표는 4단계 후 이동합니다. 1차원 예시는 남은 거리를 예측 길이로 나눠 최대 1cm씩 이동합니다. BC에서 두 방향의 시연이 반반이면 제곱 오차를 최소화하는 평균 행동은 0입니다. 확산 그림은 한 방향의 행동을 선택한 뒤 노이즈가 줄어드는 예시입니다. 두 그림 모두 학습 원리를 설명하는 모형입니다.'
  };
}
function gpu({bandwidth,peak,intensity,threads,count}) {
  const memoryLimit = bandwidth * intensity / 1000;
  const knee = peak * 1000 / bandwidth;
  const blocks = Math.ceil(count/threads), extra = blocks*threads-count;
  const limit = Math.max(knee*1.3,intensity*1.1);
  const performance = x=>Math.min(peak,bandwidth*x/1000);
  return {
    metrics:fields(['성능 상한',fmt(performance(intensity))+' TFLOP/s'],['병목',memoryLimit<peak?'메모리':memoryLimit>peak?'연산':'경계'],['전환점',fmt(knee)+' FLOP/B'],['블록 수',fmt(blocks)],['여분 스레드',fmt(extra)]),
    charts:[{title:'Roofline · 주황색 점이 현재 커널',plot:[{points:[[0,0],[knee,peak],[limit,peak]],color:blue},{points:[[intensity,performance(intensity)]],color:orange}],x:'FLOP/B',y:'TFLOP/s',bounds:[0,limit,0,peak*1.17]},
      {title:'CUDA · 마지막 블록의 스레드',bars:[bar('유효',threads-extra,green),bar('범위 밖',extra,gray)]}],
    formula:'상한 = min(최대 연산량, 대역폭 × 연산 집약도)\nint i = blockIdx.x * blockDim.x + threadIdx.x;\nif (i < N) y[i] = x[i] + z[i];',
    insight:'1 GB/s × 1 FLOP/B = 0.001 TFLOP/s입니다. 주어진 대역폭과 연산량으로 구한 이론 상한이며 실측값은 아닙니다. 아래 예시는 1차원 벡터 덧셈으로, 스레드가 배열 끝을 넘어가면 조건문으로 접근을 막습니다. FP32 덧셈의 이상적인 집약도는 읽기 8바이트와 쓰기 4바이트당 1 FLOP입니다.'
  };
}
const labs = [
  {id:'evaluation',name:'Model Evaluation',tag:'평가',summary:'오차와 분류 임계값을 바꿔 지표가 어떻게 달라지는지 확인합니다.',
    controls:[slider('error','마지막 예측 오차',-15,15,1,5),slider('threshold','분류 임계값',0,1,.01,.5)],compute:evaluation,
    source:'https://scikit-learn.org/stable/modules/model_evaluation.html'},
  {id:'quantization',name:'Quantization',tag:'정밀도',summary:'INT8, FP8, BF16에서 클리핑과 반올림 오차를 비교합니다.',
    controls:[picker('format','저장 형식',Object.keys(formats)),slider('clip','클리핑 한계',.25,16,.25,4),slider('outlier','이상치',1,16,.25,8)],compute:quantization,
    source:'https://arxiv.org/abs/2209.05433'},
  {id:'systems',name:'ML Systems',tag:'서빙',summary:'배치 크기와 요청 간격, 지연 급증이 처리량과 P99에 미치는 영향을 봅니다.',
    controls:[slider('batch','배치 크기',1,32,1,8),slider('arrival','도착 간격',1,20,1,3,' ms'),slider('tail','추가 지연',0,300,5,100,' ms')],compute:systems,
    source:'https://sre.google/sre-book/monitoring-distributed-systems/'},
  {id:'inference',name:'LLM Inference',tag:'추론',summary:'KV 캐시 크기를 계산하고 고정 배치와 연속 배치의 빈 슬롯을 비교합니다.',
    controls:[slider('prompt','입력 토큰',128,8192,128,1024),slider('output','생성 토큰',1,1024,1,256),picker('heads','KV 헤드 수',[1,4,8,16,32],8),slider('slots','동시 슬롯',1,8,1,3),picker('mode','배치 방식',['Continuous','Static'])],compute:inference,
    source:'https://huggingface.co/docs/transformers/main/continuous_batching'},
  {id:'probability',name:'Probability',tag:'확률',summary:'Softmax 온도와 정답 점수를 바꿔 교차 엔트로피, KL, 보정 오차를 읽습니다.',
    controls:[slider('score','A의 로짓',-4,5,.1,2),slider('temp','온도 T',.2,3,.1,1),slider('confidence','마지막 그룹 신뢰도',.7,1,.01,.95)],compute:probability,
    source:'https://scikit-learn.org/stable/modules/calibration.html'},
  {id:'statistics',name:'Statistics',tag:'통계',summary:'Bootstrap 신뢰구간과 모델 복잡도에 따른 편향·분산을 비교합니다.',
    controls:[slider('n','표본 크기',5,150,5,30),picker('level','신뢰 수준 (%)',[90,95,99],95),slider('complexity','모델 복잡도',1,10,1,3)],compute:statistics,
    source:'https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.bootstrap.html'},
  {id:'robot',name:'Robot Learning',tag:'로봇',summary:'행동 묶음과 재관측 주기를 바꾸고 BC, Diffusion Policy의 차이를 살펴봅니다.',
    controls:[slider('chunk','예측 길이',1,16,1,8),slider('execute','실행 길이',1,16,1,4),slider('shift','목표 이동',-6,6,1,4,' cm'),slider('weight','위로 가는 시연',0,100,5,50,'%'),slider('noise','초기 노이즈',0,100,1,80,'%')],compute:robot,
    source:'https://arxiv.org/abs/2303.04137'},
  {id:'gpu',name:'GPU Computing',tag:'GPU',summary:'Roofline의 병목을 찾고 CUDA 커널의 블록과 스레드 수를 계산합니다.',
    controls:[slider('bandwidth','대역폭',100,3000,100,1000,' GB/s'),slider('peak','최대 연산량',5,200,5,60,' TFLOP/s'),slider('intensity','연산 집약도',1,250,1,32,' FLOP/B'),picker('threads','블록당 스레드',[32,64,128,256,512,1024],256),slider('count','배열 길이 N',1,4096,1,1000)],compute:gpu,
    source:'https://docs.nvidia.com/nsight-compute/ProfilingGuide/index.html'}
];
