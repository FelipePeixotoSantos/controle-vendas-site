import React, { useEffect, useMemo, useState } from 'react';
import { Button } from './components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './components/ui/card';
import { Input } from './components/ui/input';
import { Label } from './components/ui/label';
import { Badge } from './components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './components/ui/table';
import { Modal } from './components/ui/modal';
import { Download, Upload, Plus, Trash2, RefreshCcw } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, LineChart, Line, CartesianGrid } from 'recharts';

type Periodo = 'Manhã'|'Tarde'|'Noite';
type Registro = { id:string; data:string; periodo:Periodo; totalClientes:number; vendasConvertidas:number; clientesApenasVendo:number; produtosEmFalta:string[]; };
const uuid = () => Math.random().toString(36).slice(2)+Date.now().toString(36);
const toPct = (n:number)=> (n*100).toFixed(1)+'%';

const seed: Registro[] = [
  { id: uuid(), data: new Date().toISOString().slice(0,10), periodo: 'Manhã', totalClientes: 15, vendasConvertidas: 7, clientesApenasVendo: 5, produtosEmFalta: ['Produto A'] },
  { id: uuid(), data: new Date().toISOString().slice(0,10), periodo: 'Tarde', totalClientes: 20, vendasConvertidas: 12, clientesApenasVendo: 6, produtosEmFalta: ['Produto B', 'Produto C'] },
  { id: uuid(), data: new Date().toISOString().slice(0,10), periodo: 'Noite', totalClientes: 25, vendasConvertidas: 10, clientesApenasVendo: 8, produtosEmFalta: ['Produto A', 'Produto B'] },
];

function useLocalState<T>(key:string, init:T){
  const [state, setState] = useState<T>(() => { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) as T : init; });
  useEffect(()=>{ localStorage.setItem(key, JSON.stringify(state)); }, [key, state]);
  return [state, setState] as const;
}

function Stat({label, value, helper}:{label:string; value:string; helper?:string}){
  return (
    <Card>
      <CardHeader className="pb-2"><CardTitle className="text-sm text-gray-500">{label}</CardTitle></CardHeader>
      <CardContent><div className="text-3xl font-semibold">{value}</div>{helper && <div className="text-xs text-gray-500 mt-1">{helper}</div>}</CardContent>
    </Card>
  );
}

export default function App(){
  const [registros, setRegistros] = useLocalState<Registro[]>('laveli-registros', seed);
  const [filtroPeriodo, setFiltroPeriodo] = useState<'Todos'|Periodo>('Todos');
  const [busca, setBusca] = useState('');
  const [modalAberto, setModalAberto] = useState(false);
  const [editando, setEditando] = useState<Registro|null>(null);

  const filtrados = useMemo(()=> registros.filter(r => (filtroPeriodo==='Todos' || r.periodo===filtroPeriodo) && (!busca || r.produtosEmFalta.join(' ').toLowerCase().includes(busca.toLowerCase()))), [registros, filtroPeriodo, busca]);

  const kpis = useMemo(()=>{
    const totClientes = filtrados.reduce((a,b)=>a+b.totalClientes,0);
    const totVendas = filtrados.reduce((a,b)=>a+b.vendasConvertidas,0);
    const taxa = totClientes ? totVendas/totClientes : 0;
    const apenasVendo = filtrados.reduce((a,b)=>a+b.clientesApenasVendo,0);
    const produtosFaltantes = filtrados.flatMap(r=>r.produtosEmFalta).reduce<Record<string, number>>((acc,p)=>{acc[p]=(acc[p]||0)+1;return acc;},{});
    const topFaltas = Object.entries(produtosFaltantes).sort((a,b)=>b[1]-a[1]).slice(0,3);
    return {totClientes, totVendas, taxa, apenasVendo, topFaltas};
  }, [filtrados]);

  const dadosGrafico = useMemo(()=>{
    const by: Record<string, {periodo:string; clientes:number; vendas:number; conversao:number}> = {};
    for(const r of filtrados){
      const k = r.periodo;
      if(!by[k]) by[k] = {periodo:k, clientes:0, vendas:0, conversao:0};
      by[k].clientes += r.totalClientes;
      by[k].vendas += r.vendasConvertidas;
    }
    return Object.values(by).map(v=>({...v, conversao: v.clientes? Number((v.vendas/v.clientes*100).toFixed(1)) : 0}));
  }, [filtrados]);

  const exportCSV = () => {
    const headers = ['data','periodo','totalClientes','vendasConvertidas','clientesApenasVendo','produtosEmFalta'];
    const body = registros.map(r => [r.data, r.periodo, r.totalClientes, r.vendasConvertidas, r.clientesApenasVendo, r.produtosEmFalta.join('|')].join(','));
    const csv = [headers.join(','), ...body].join('\n');
    const blob = new Blob([csv], {type:'text/csv;charset=utf-8;'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href=url; a.download='controle-vendas.csv'; a.click(); URL.revokeObjectURL(url);
  };

  const importarCSV = async (file:File) => {
    const text = await file.text();
    const [header, ...lines] = text.split(/\r?\n/).filter(Boolean);
    const idx = (k:string)=> header.split(',').findIndex(h=>h.trim().toLowerCase()===k);
    const iData=idx('data'), iPer=idx('periodo'), iTot=idx('totalclientes'), iVend=idx('vendasconvertidas'), iVendo=idx('clientesapenasvendo'), iFalta=idx('produtosemfalta');
    const rows: Registro[] = lines.map(l=>{const c=l.split(','); return {id:uuid(), data:c[iData]||new Date().toISOString().slice(0,10), periodo:(c[iPer] as Periodo)||'Manhã', totalClientes:Number(c[iTot]||0), vendasConvertidas:Number(c[iVend]||0), clientesApenasVendo:Number(c[iVendo]||0), produtosEmFalta:(c[iFalta]||'').split('|').map(s=>s.trim()).filter(Boolean)};});
    setRegistros(prev => [...rows, ...prev]);
  };

  const FormRegistro: React.FC<{initial?:Partial<Registro>; onSave:(r:Registro)=>void}> = ({initial={}, onSave}) => {
    const [data, setData] = useState(initial.data ?? new Date().toISOString().slice(0,10));
    const [periodo, setPeriodo] = useState<Periodo>((initial.periodo as Periodo) ?? 'Manhã');
    const [totalClientes, setTotalClientes] = useState<number>(initial.totalClientes ?? 0);
    const [vendasConvertidas, setVendasConvertidas] = useState<number>(initial.vendasConvertidas ?? 0);
    const [clientesApenasVendo, setClientesApenasVendo] = useState<number>(initial.clientesApenasVendo ?? 0);
    const [produtos, setProdutos] = useState<string>((initial.produtosEmFalta ?? []).join(', '));
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        <div><Label>Data</Label><Input type="date" value={data} onChange={e=>setData(e.target.value)} /></div>
        <div><Label>Período</Label>
          <select value={periodo} onChange={e=>setPeriodo(e.target.value as Periodo)} className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm">
            <option>Manhã</option><option>Tarde</option><option>Noite</option>
          </select>
        </div>
        <div><Label>Total de Clientes na Loja</Label><Input inputMode="numeric" value={totalClientes} onChange={e=>setTotalClientes(Number(e.target.value||0))}/></div>
        <div><Label>Total de Vendas Convertidas</Label><Input inputMode="numeric" value={vendasConvertidas} onChange={e=>setVendasConvertidas(Number(e.target.value||0))}/></div>
        <div><Label>Total de Clientes Apenas Vendo</Label><Input inputMode="numeric" value={clientesApenasVendo} onChange={e=>setClientesApenasVendo(Number(e.target.value||0))}/></div>
        <div className="sm:col-span-2"><Label>Produtos em Falta (separe por vírgula)</Label><Input value={produtos} onChange={e=>setProdutos(e.target.value)} placeholder="Produto A, Produto B"/></div>
        <div className="sm:col-span-2 flex justify-end"><Button onClick={()=> onSave({id:uuid(), data, periodo, totalClientes, vendasConvertidas, clientesApenasVendo, produtosEmFalta: produtos.split(',').map(s=>s.trim()).filter(Boolean)})}>Salvar</Button></div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 p-4 sm:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex items-center justify-between">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">Controle de Clientes & Vendas</h1>
          <div className="flex gap-2">
            <Button variant="outline" onClick={()=>setRegistros(seed)} title="Restaurar dados de exemplo"><RefreshCcw className="w-4 h-4 mr-2"/>Demo</Button>
            <Button variant="outline" onClick={exportCSV} title="Exportar CSV"><Download className="w-4 h-4 mr-2"/>Exportar</Button>
            <label className="inline-flex items-center">
              <input hidden type="file" accept=".csv" onChange={(e)=> e.target.files && importarCSV(e.target.files[0])}/>
              <Button><Upload className="w-4 h-4 mr-2"/>Importar CSV</Button>
            </label>
            <Button onClick={()=>{ setEditando(null); (document.getElementById('open-modal') as HTMLButtonElement)?.click(); }}>Novo Registro</Button>
          </div>
        </header>

        <div className="grid gap-4 md:grid-cols-4">
          <Stat label="Clientes" value={String(kpis.totClientes)} helper="Total no período filtrado" />
          <Stat label="Vendas" value={String(kpis.totVendas)} helper="Convertidas" />
          <Stat label="Taxa de Conversão" value={toPct(kpis.taxa)} helper="Vendas / Clientes" />
          <Stat label="Apenas Vendo" value={String(kpis.apenasVendo)} />
        </div>

        <Card>
          <CardContent className="pt-6">
            <div className="grid gap-3 md:grid-cols-4 items-end">
              <div>
                <Label>Período</Label>
                <select value={filtroPeriodo} onChange={e=>setFiltroPeriodo(e.target.value as any)} className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm">
                  <option>Todos</option><option>Manhã</option><option>Tarde</option><option>Noite</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <Label>Buscar por produto em falta</Label>
                <div className="flex gap-2">
                  <Input placeholder="Ex.: Produto A" value={busca} onChange={e=>setBusca(e.target.value)} />
                  <Button variant="outline" onClick={()=>setBusca('')}>Limpar</Button>
                </div>
              </div>
              <div></div>
            </div>
          </CardContent>
        </Card>

        <div className="grid md:grid-cols-2 gap-4">
          <Card>
            <CardHeader><CardTitle>Clientes vs Vendas por Período</CardTitle></CardHeader>
            <CardContent className="h-[320px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dadosGrafico}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="periodo" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="clientes" name="Clientes" />
                  <Bar dataKey="vendas" name="Vendas" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Taxa de Conversão (%)</CardTitle></CardHeader>
            <CardContent className="h-[320px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dadosGrafico}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="periodo" />
                  <YAxis unit="%" />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="conversao" name="Conversão (%)" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <CardTitle>Registros</CardTitle>
            <div className="text-sm text-gray-500">{filtrados.length} encontrado(s)</div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Data</TableHead>
                  <TableHead>Período</TableHead>
                  <TableHead className="text-right">Clientes</TableHead>
                  <TableHead className="text-right">Vendas</TableHead>
                  <TableHead className="text-right">Apenas vendo</TableHead>
                  <TableHead>Produtos em falta</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtrados.map(r => (
                  <TableRow key={r.id}>
                    <TableCell>{r.data}</TableCell>
                    <TableCell>{r.periodo}</TableCell>
                    <TableCell className="text-right">{r.totalClientes}</TableCell>
                    <TableCell className="text-right">{r.vendasConvertidas}</TableCell>
                    <TableCell className="text-right">{r.clientesApenasVendo}</TableCell>
                    <TableCell className="space-x-1">{r.produtosEmFalta.length? r.produtosEmFalta.map((p,i)=>(<Badge key={p+i}>{p}</Badge>)) : <span className="text-gray-400">—</span>}</TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button variant="outline" onClick={()=>{setEditando(r); setModalAberto(true);}}>Editar</Button>
                      <Button variant="destructive" onClick={()=> setRegistros(prev=>prev.filter(x=>x.id!==r.id))}><Trash2 className="w-4 h-4 inline -mt-0.5 mr-1"/>Remover</Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Modal open={modalAberto} onClose={()=>{setModalAberto(false); setEditando(null);}} title={editando? 'Editar Registro' : 'Novo Registro'}>
          <FormRegistro initial={editando||{}} onSave={(novo)=>{ if(editando){ setRegistros(prev=>prev.map(r=> r.id===editando.id? {...novo, id: editando.id}: r)); } else { setRegistros(prev=>[novo, ...prev]); } setModalAberto(false); setEditando(null); }} />
        </Modal>

        <footer className="text-center text-xs text-gray-500">Salvamento local automático no seu navegador.</footer>
      </div>
    </div>
  );
}
