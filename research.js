// Small synthetic examples. The same drawing functions power the cards and the dialogs.
(() => {
  const primary='currentColor', secondary='var(--pair)';
  const stroke=(d,colour=primary,width=1,opacity=1,more='')=>
    `<path d="${d}" stroke="${colour}" stroke-width="${width}" opacity="${opacity}" ${more}/>`;
  const dot=(x,y,r,colour=primary,opacity=1)=>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${colour}" opacity="${opacity}"/>`;
  const label=(x,y,text,colour='var(--muted)')=>
    `<text x="${x}" y="${y}" font-size="10" fill="${colour}" text-anchor="middle" font-family="ui-monospace,monospace">${text}</text>`;
  const spark=d=>stroke(d,'var(--ink)',2.1,1,'pathLength="100" class="glint"');
  const diagram=content=>`<svg viewBox="0 0 340 154" aria-hidden="true" focusable="false">${content}</svg>`;

  // Two examples of a decoding target: a visual feature and a reach trajectory.
  function orientations(x,y,scale=1) {
    let choices='';
    [-45,45,0].forEach((angle,i)=>{
      const colour=i===1?secondary:primary;
      let stripes='';
      for(let offset=-9;offset<=9;offset+=4.5){
        const h=Math.sqrt(11*11-offset*offset);
        stripes+=stroke(`M${offset} ${-h}V${h}`,colour,1.75);
      }
      if(i===1)choices+=dot(0,0,18,colour,.13);
      choices+=`<g transform="translate(${(i-1)*34} 0) rotate(${angle})" opacity="${i===1?1:.44}">
        <circle r="13" stroke="${colour}" stroke-width="1.35"/>${stripes}</g>`;
    });
    return `<g transform="translate(${x} ${y}) scale(${scale})">${choices}</g>`;
  }

  function trajectory(x,y,scale=1) {
    const d='M-35 13C-15 12-17-12 2-3S20-13 32-13';
    return `<g transform="translate(${x} ${y}) scale(${scale})">
      ${dot(-35,13,3.5,primary)}${stroke(d,secondary,7,.11)}${stroke(d,secondary,2)}${spark(d)}
      <circle cx="32" cy="-13" r="9" stroke="${secondary}" stroke-width="1.4"/>
      ${dot(32,-13,13,secondary,.1)}${dot(32,-13,3.5,secondary)}</g>`;
  }

  function decoding(task) {
    const movement=task===1;
    let plot='';
    for(let i=0;i<4;i++){
      const y=29+i*10;
      const burst=35+17*(movement?3-i:i);
      plot+=stroke(`M16 ${y}H106`,primary,.75,.19);
      const times=[18+i%3*4,burst-6,burst,burst+4,burst+9,105-i%2*5];
      times.forEach((x,j)=>{
        const active=j>0 && j<5;
        plot+=stroke(`M${x} ${y-3.5}v7`,active?secondary:primary,active?1.8:1.4,active?.96:.64);
      });
    }
    // Continuous field potential traces share the raster's time axis.
    for(let channel=0;channel<2;channel++){
      let trace='';
      for(let t=0;t<=90;t++){
        const phase=channel*1.7+(movement?2:0);
        const envelope=2+5*Math.exp(-(((t-(movement?62:30))/18)**2));
        const y=84+channel*22+envelope*Math.sin(.36*t+phase)
          +2.3*Math.sin(.12*t+phase)+1.3*Math.sin(.92*t+channel);
        trace+=(t?'L':'M')+(16+t)+' '+y.toFixed(1);
      }
      plot+=stroke(trace,primary,5,.1)+stroke(trace,primary,1.6);
    }
    plot+='<g class="cursor">'+stroke('M65 23V117',secondary,7,.09)+stroke('M65 23V117',secondary,1,.75)+'</g>';
    plot+=stroke('M111 45H126',secondary,1.4)+stroke('M111 95H126',primary,1.4);

    // Illustrative network paths for each task.
    const layers=[[130,[45,70,95]],[161,[33,58,82,107]],[192,[54,86]]];
    const routes=task===undefined?[[0,0,0],[2,3,1]]:
      movement?[[0,2,1],[2,3,1]]:[[0,0,0],[2,1,0]];
    for(let i=0;i<2;i++){
      const [x,ys]=layers[i], [next,ends]=layers[i+1];
      ys.forEach((y,a)=>ends.forEach((end,b)=>{
        const active=routes.some(r=>r[i]===a && r[i+1]===b);
        plot+=stroke(`M${x} ${y}L${next} ${end}`,primary,active?1.6:1,active?.93:.29);
      }));
    }
    layers.forEach(([x,ys],i)=>ys.forEach((y,j)=>{
      const active=routes.some(r=>r[i]===j);
      plot+=dot(x,y,5,'var(--panel,var(--bg))')+dot(x,y,active?4.5:3.4,active?secondary:primary,active?1:.6);
      if(active)plot+=dot(x,y,8,secondary,.12);
    }));
    if(task===undefined){
      plot+=stroke('M201 54Q214 54 220 42H229M201 86Q214 86 220 98H229',primary,1.35);
      plot+=orientations(276,42,.87)+trajectory(276,98,.87);
    }else{
      plot+=stroke('M202 70H219M215 66L219 70L215 74',primary,1.5);
      plot+=movement?trajectory(274,70,1.19):orientations(274,70);
    }
    const output=task===undefined?'Predictions':movement?'Trajectory':'Orientation';
    return plot+label(61,136,'Neural signals')+label(161,136,'Decoder')+label(275,136,output);
  }

  function foundation(transfer) {
    let plot='';
    const connect=d=>stroke(d,primary,6,.08)+stroke(d,primary,1.25,.75)+spark(d);
    const signal=(x,y,i,masked)=>{
      const trace=(start,end,colour)=>{
        let d='';
        for(let t=start;t<=end;t++){
          const h=4*Math.sin(t*.28+i*3)+2*Math.sin(t*.78+i)+3*Math.sin(t*.13+i*5);
          d+=(t===start?'M':'L')+(x+t)+' '+(y+h).toFixed(1);
        }
        return stroke(d,colour,1.55);
      };
      const a=[13,31,21,0][i], b=a+16;
      if(i===3)return trace(0,60,primary);
      const gap=masked
        ? `<rect x="${x+a}" y="${y-10}" width="16" height="20" rx="3" fill="${secondary}" fill-opacity=".1" stroke="${secondary}" stroke-width="1" stroke-dasharray="2 3"/>`
        : trace(a,b,secondary);
      return trace(0,a,primary)+gap+trace(b,60,primary);
    };
    if(transfer){
      plot+=signal(27,70,3,false)+connect('M92 70H135');
      plot+=connect('M205 70C229 70 225 42 246 42')+connect('M205 70C229 70 225 98 246 98');
      plot+=orientations(284,42,.74)+trajectory(284,98,.74);
      plot+=label(57,136,'New subject')+label(284,69,'Orientation')+label(284,132,'Trajectory');
    }else{
      [32,70,108].forEach((y,i)=>{
        plot+=label(15,y+3,'ABC'[i])+signal(28,y,i,true);
        plot+=connect(`M95 ${y}C115 ${y} 114 70 136 70`);
        plot+=connect(`M204 70C227 70 225 ${y} 247 ${y}`);
        plot+=signal(255,y,i,false);
      });
      plot+=label(56,136,'Masked input')+label(285,136,'Prediction');
    }
    // Reuse the same stack in both stages to show which part transfers.
    for(let layer=3;layer>=0;layer--){
      const y=45+layer*16, colour=layer===0?secondary:primary;
      const plane=`M170 ${y-18}l39 18-39 18-39-18Z`;
      plot+=`<path d="${plane}" fill="var(--panel,var(--bg))" fill-opacity=".87"/>
        <path d="${plane}" fill="${colour}" fill-opacity=".16" stroke="${colour}" stroke-width="1.5"/>`;
      for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
        plot+=dot(170+(i-j)*10,y+(i+j)*4.6,2,colour,.88);
      }
    }
    return plot+label(170,136,transfer?'Same model':'Shared model');
  }

  function predictions(reveal) {
    // Two hypothetical responses to a sustained stimulus, in SVG coordinates.
    const sustained=x=>110-76*(1-Math.exp(-(x-39)/19));
    const adapting=x=>sustained(x)+65*(1-Math.exp(-Math.pow(Math.max(0,x-105)/80,2)));
    const path=(f,start,end)=>{
      const points=[];
      for(let x=start;x<=end;x+=2) points.push(x+','+f(x).toFixed(2));
      return 'M'+points.join('L');
    };
    const ink='var(--ink)', muted='var(--muted)';
    let plot=stroke('M32 16V122H318',muted,1,.55)
      +'<g transform="translate(17 69) rotate(-90)">'+label(0,0,'Firing rate')+'</g>'
      +label(174,140,'Time')
      +label(236,24,'Sustained',primary)+label(236,114,'Adapting',secondary);
    for(const y of [34,66,98]) plot+=stroke('M32 '+y+'H318',muted,.7,.26,'stroke-dasharray="2 5"');
    const early=path(sustained,39,105);
    plot+=stroke(early,primary,8,.1)+stroke(early,primary,2);
    for(const [f,colour] of [[sustained,primary],[adapting,secondary]]){
      const curve=path(f,105,311);
      plot+=stroke(curve,colour,8,.1)+stroke(curve,colour,2)+spark(curve);
    }
    // Mark observations separately from the curves, including the held-out points.
    const sample=(x,y)=>dot(x,y,5.1,'var(--panel,var(--bg))')+dot(x,y,3.1,ink);
    [0,4,-3,2,-2,4,-1].forEach((noise,i)=>{
      const x=39+i*11;
      plot+=sample(x,sustained(x)+noise);
    });
    plot+='<rect x="267" y="15" width="47" height="102" rx="6" fill="var(--pair)" fill-opacity=".09"/>';
    if(reveal){
      [-5,3,-2,5,-1].forEach((noise,i)=>{
        const x=271+i*10;
        plot+=sample(x,adapting(x)+noise);
      });
    }else{
      plot+=stroke('M290 43V89M286 47L290 43L294 47M286 85L290 89L294 85',ink,1.3,.8);
    }
    return plot;
  }

  const research={
    decoding:{
      draw:decoding, modes:['Perception','Movement'],
      notes:[
        'Which pattern did the person see? A decoder can use neural activity to predict the orientation of the stripes. Here it selects the middle pattern.',
        'Where does the person intend to reach? Here the decoder estimates a sequence of positions, tracing a path toward the target.'
      ],
      method:'I’m interested in how neural decoding can help us study perception, cognition and action. Signals of interest range from spikes and local field potentials (LFPs) to intracranial EEG (iEEG), including ECoG.',
      disclaimer:'Two illustrative tasks with simulated neural signals and predictions.'
    },
    learning:{
      draw:foundation, modes:['Pretraining','Transfer'],
      notes:[
        'One way to pretrain a model is to hide parts of neural recordings from several people (A, B and C) and ask the model to predict the missing signals.',
        'Can the same pretrained model adapt to a new person or task, such as identifying a visual pattern or tracking movement? How many labeled examples would it need?'
      ],
      method:'I’m interested in training foundation models on large, diverse collections of neural recordings. I want to understand which representations transfer across people, recording sessions and tasks.',
      disclaimer:'Illustration of a possible training setup using simulated signals.'
    },
    ai:{
      draw:predictions, modes:['Predictions','New data'],
      notes:[
        'Both curves fit the early recordings. If the stimulus stays on, will the neuron keep firing at a high rate or gradually slow down? The shaded interval is where the predictions differ most.',
        'The new recordings in the shaded interval fall close to the blue curve. They favor adaptation. The neuron slows down even though the stimulus stays on.'
      ],
      method:'I’m interested in how AI can help scientists propose competing explanations for a pattern and decide which experiment would best distinguish them.',
      disclaimer:'Simulated example. Dots represent recordings and lines represent model predictions.'
    }
  };
  for (const card of document.querySelectorAll('.topic')) {
    const key=card.dataset.topic;
    const {draw,modes,notes,method,disclaimer}=research[key];
    card.querySelector('.illustration').innerHTML=diagram(draw());
    card.onclick=()=>{
      const demo=element('div','');
      demo.className='demo';
      demo.dataset.topic=key;
      const figure=element('div','');
      figure.className='illustration';
      const choices=element('div','');
      choices.className='choices';
      choices.setAttribute('role','group');
      choices.setAttribute('aria-label','Illustration view');
      const note=element('p','');
      note.className='explanation';
      note.setAttribute('aria-live','polite');
      const buttons=modes.map((name,i)=>{
        const button=element('button',name);
        button.onclick=()=>select(i);
        choices.append(button);
        return button;
      });
      function select(index) {
        buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(index===j)));
        figure.innerHTML=diagram(draw(index));
        note.textContent=notes[index];
      }
      const description=element('p',method);
      description.className='method';
      demo.append(description,figure,choices,note,element('small',disclaimer));
      select(0);
      show(card.querySelector('.title').textContent.trim(),demo);
    };
  }
})();
