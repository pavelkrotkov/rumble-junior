import exercises from '../curriculum/exercises.json'
import techniques from '../curriculum/techniques.json'
import films from '../curriculum/videos.json'
import catalog from '../curriculum/music.json'
import type { Step } from './engine'
export interface Lesson {
  id:string;title:string;objective:string;week:number;session:number;targetAge:number;music:string;
  introduces:string[];prerequisites:string[];review:string[];equipment:string[];assessment:string;
  coach:string;easier:string;harder:string;segments:Step[]
}
export interface Film {id:string;kind:string;title:string;src:string;start:number;end:number;fallback:string;exercise:string}
export const lessons=Object.values(import.meta.glob<Lesson>('../curriculum/lessons/*.json',{import:'default',eager:true})).sort((a,b)=>a.id.localeCompare(b.id))
export const exercise=Object.fromEntries(exercises.map(e=>[e.id,e]))
export const skill=Object.fromEntries(techniques.map(s=>[s.id,s]))
export const film:Record<string,Film>=Object.fromEntries(films.map(v=>[v.id,v]))
export const music:Record<string,{playlistUrl:string;title:string}>=catalog
export interface Result {lesson:string;when:string;introduced:string[];mastered:string[];note:string;favorite:string;feeling:string}
export function readHistory(store:Pick<Storage,'getItem'>):Result[] {
  try {const rows:unknown=JSON.parse(store.getItem('rj.history.v1')||'[]')
    return Array.isArray(rows)?rows.filter(r=>r&&typeof r.lesson==='string'&&Array.isArray(r.mastered)&&Array.isArray(r.introduced)):[]}
  catch{return []}
}
export function saveResult(store:Pick<Storage,'getItem'|'setItem'>,result:Result) {
  store.setItem('rj.history.v1',JSON.stringify([...readHistory(store),result]))
}
