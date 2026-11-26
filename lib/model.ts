export const categories=['Todos','Receitas','Lugares','Filmes','Livros','Produtos','Treinos','Software','Séries','Eventos','Artigos','Outros'] as const;
export type Category=typeof categories[number];
export type Entry={id:string;type:'link'|'note';title:string;content:string;url?:string;category:string;collectionId?:string;createdAt:string;updatedAt:string};
export type Collection={id:string;name:string};
export type Profile={name:string;username:string;avatar:string;goals:string[];sources:string[];interests:string[]};
export type Store={onboardingDone:boolean;profile:Profile;entries:Entry[];collections:Collection[]};
export const initialStore:Store={onboardingDone:false,profile:{name:'',username:'',avatar:'🌿',goals:[],sources:[],interests:[]},entries:[],collections:[]};
export const KEY='findora-v1';
export function isValidUsername(v:string){return /^[A-Za-z0-9_]{3,30}$/.test(v)}
export function isValidUrl(v:string){try{const u=new URL(v);return ['https:','http:'].includes(u.protocol)}catch{return false}}
export function searchEntries(entries:Entry[],query:string,category:string,collectionId?:string){const q=query.trim().toLocaleLowerCase();return entries.filter(e=>(category==='Todos'||e.category===category)&&(!collectionId||e.collectionId===collectionId)&&(!q||[e.title,e.content,e.url||''].some(s=>s.toLocaleLowerCase().includes(q))))}
export function newId(){return crypto.randomUUID()}
export function loadStore():Store{try{const raw=localStorage.getItem(KEY);if(!raw)return initialStore;const parsed=JSON.parse(raw);if(!parsed||!Array.isArray(parsed.entries)||!Array.isArray(parsed.collections)||!parsed.profile)return initialStore;return {...initialStore,...parsed}}catch{return initialStore}}
