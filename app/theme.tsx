'use client';
import {useEffect} from 'react';
export default function Theme(){useEffect(()=>{const t=localStorage.getItem('theme');if(t)document.documentElement.dataset.theme=t},[]);
return <button onClick={()=>{const d=document.documentElement,c=d.dataset.theme||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light');d.dataset.theme=c==='dark'?'light':'dark';localStorage.setItem('theme',d.dataset.theme)}}>Toggle theme</button>}
