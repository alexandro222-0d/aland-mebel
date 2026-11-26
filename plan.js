const plan = document.querySelector('#plan');
const dimensionA = document.querySelector('#a-mm');
const dimensionB = document.querySelector('#b-mm');
const edges = [...document.querySelectorAll('#edge-options input')];
const configurations = new Map();
const layout = document.querySelector('#kitchen-layout');
const kitchenDepths = new Map();
const partChoice = document.querySelector('#part-choice');
const partName = document.querySelector('#part-name');
const partCount = document.querySelector('#part-count');
const removePart = document.querySelector('#remove-part');
const newPart = () => ({width:'600',height:'400',edges:[false,true,false,false],name:'',count:'1'});
const parts = [newPart()];
let partIndex = 0;
let active;
let kind;

function drawPlan() {
  if (kind === 'cut') {
    Object.assign(parts[partIndex], {width:dimensionA.value,height:dimensionB.value,edges:edges.map(edge => edge.checked),name:partName.value,count:partCount.value});
    partChoice.options[partIndex].textContent = partName.value.trim() || 'Деталь ' + (partIndex + 1);
  }
  const w = dimensionA.valueAsNumber, h = dimensionB.valueAsNumber;
  const kitchen = kind === 'kitchen';
  const corner = kitchen && layout.value === 'corner';
  const wing = document.querySelector('#wing-width').valueAsNumber;
  document.querySelector('#corner-controls').hidden = !corner;
  if (kitchen) kitchenDepths.set(active + ':' + layout.value, dimensionB.value);
  configurations.set(active, [dimensionA.value, dimensionB.value, edges.map(e => e.checked)]);
  const info = document.querySelector('#plan-info');
  if (![w,h].every(n => Number.isInteger(n) && n > 0 && n <= 20000)) {
    plan.replaceChildren();
    info.textContent = 'Введите оба размера от 1 до 20 000 мм.';
    return;
  }
  if (corner && (!Number.isInteger(wing) || wing <= 0 || wing >= w)) {
    plan.replaceChildren();
    info.textContent = 'Ширина крыла должна быть больше нуля и меньше длины основной стены.';
    return;
  }
  const scale = Math.min(285/w,150/h,kind === 'cut' ? .32 : .085);
  const width=w*scale, height=h*scale, x=205-width/2, y=111-height/2;
  const line=(x1,y1,x2,y2,color='#99988e',weight=1)=>'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+color+'" stroke-width="'+weight+'"/>';
  let drawing='<rect x="'+x+'" y="'+y+'" width="'+width+'" height="'+height+'" fill="#4a453c" stroke="#cabda7"/>';
  if(kind==='cut'){
    const coords=[[x,y,x+width,y],[x,y+height,x+width,y+height],[x,y,x,y+height],[x+width,y,x+width,y+height]];
    edges.forEach((edge,i)=>{if(edge.checked)drawing+=line(...coords[i],'#ff9c66',4)});
  }else if(kitchen){
    const depth = Math.min(600 * scale, width / 3, height / 4);
    const counter = (left, top, w, h) => '<rect x="'+left+'" y="'+top+'" width="'+w+'" height="'+h+'" fill="#776958" stroke="#dbc7ac"/>';
    drawing = '<rect x="'+x+'" y="'+y+'" width="'+width+'" height="'+height+'" fill="none" stroke="#777" stroke-dasharray="4 3"/>';
    drawing += counter(x,y,width,layout.value === 'straight' ? height : depth);
    if (['corner','u','peninsula'].includes(layout.value)) {
      const wingWidth = corner ? wing * scale : depth;
      const wingX = corner && document.querySelector('#corner-side').value === 'right' ? x + width - wingWidth : x;
      drawing += counter(wingX,y+depth,wingWidth,height-depth);
    }
    if (layout.value === 'u') drawing += counter(x+width-depth,y+depth,depth,height-depth);
    if (layout.value === 'parallel') drawing += counter(x,y+height-depth,width,depth);
    if (layout.value === 'island') drawing += counter(x+width*.24,y+height*.56,width*.52,depth);
    if (layout.value === 'peninsula') drawing += counter(x+depth,y+height-depth,width*.68-depth,depth);
  }else{
    const sections=Math.max(1,Math.min(8,Math.round(w/600)));
    for(let i=1;i<sections;i++) drawing+=line(x+width*i/sections,y,x+width*i/sections,y+height);
  }
  drawing+=line(x,y-9,x+width,y-9)+line(x-8,y,x-8,y+height);
  plan.innerHTML=drawing+'<g fill="#f3efe7" font-size="14" text-anchor="middle"><text x="205" y="'+(y-15)+'">'+w+'</text><text x="'+(x-13)+'" y="'+(y+height/2+4)+'" text-anchor="end">'+h+'</text></g>';
  info.textContent=w+' × '+h+' мм · '+(kind==='cut'?'Оранжевым отмечена кромка':kitchen?layout.selectedOptions[0].text+' · Схема условная':'Секции показаны условно');
}

function updateKitchenDepth() {
  document.querySelector('#dim-b').textContent = layout.value === 'straight' ? 'Глубина ряда, мм' : 'Общая глубина, мм';
  document.querySelector('#dim-a').textContent = layout.value === 'corner' ? 'Длина основной стены, мм' : 'Ширина, мм';
  if (layout.value === 'corner') document.querySelector('#dim-b').textContent = 'Длина бокового крыла, мм';
  dimensionB.value = kitchenDepths.get(active + ':' + layout.value) ?? (layout.value === 'straight' ? 600 : 2400);
}

function switchPlan(){
  active=topic.value;
  kind=topic.selectedOptions[0].dataset.kind || active;
  const cut=kind==='cut', wardrobe=kind==='wardrobe';
  const [a,b,selected]=configurations.get(active) || [cut?600:wardrobe?1800:3000,cut?400:wardrobe?2400:600,[false,true,false,false]];
  dimensionA.value=a;dimensionB.value=b;
  document.querySelector('#dim-a').textContent=cut?'Длина, мм':'Ширина, мм';
  document.querySelector('#dim-b').textContent=cut?'Ширина, мм':wardrobe?'Высота, мм':'Глубина, мм';
  document.querySelector('#plan-view').textContent=wardrobe?'Вид спереди':'Вид сверху';
  document.querySelector('#edge-options').hidden=!cut;
  document.querySelector('#cut-parts').hidden=!cut;
  document.querySelector('#layout-field').hidden=kind!=='kitchen';
  if (kind === 'kitchen') {
    layout.value = kitchenLayouts.get(active) || 'straight';
    updateKitchenDepth();
  }
  edges.forEach((e,i)=>e.checked=selected[i]);
  if (cut) {
    showPart();
    return;
  }
  drawPlan();
}

function showPart() {
  partChoice.replaceChildren(...parts.map((part, index) => new Option(part.name.trim() || 'Деталь ' + (index + 1), index)));
  partChoice.value = partIndex;
  const part = parts[partIndex];
  dimensionA.value = part.width;
  dimensionB.value = part.height;
  partName.value = part.name;
  partCount.value = part.count;
  edges.forEach((edge, index) => edge.checked = part.edges[index]);
  removePart.disabled = parts.length === 1;
  drawPlan();
}

partChoice.addEventListener('change', () => {
  partIndex = Number(partChoice.value);
  showPart();
});
document.querySelector('#add-part').addEventListener('click', () => {
  parts.push(newPart());
  partIndex = parts.length - 1;
  showPart();
  partName.focus();
});
removePart.addEventListener('click', () => {
  parts.splice(partIndex, 1);
  partIndex = Math.min(partIndex, parts.length - 1);
  showPart();
  partChoice.focus();
});
for (const input of [partName, partCount]) input.addEventListener('input', drawPlan);
for(const input of [dimensionA,dimensionB,document.querySelector('#corner-side'),document.querySelector('#wing-width'),...edges])input.addEventListener('input',drawPlan);
const kitchenLayouts = new Map();
layout.addEventListener('change', () => {
  kitchenLayouts.set(active, layout.value);
  updateKitchenDepth();
  drawPlan();
});
topic.addEventListener('configurationchange',switchPlan);
selectTopic(topic.value);
