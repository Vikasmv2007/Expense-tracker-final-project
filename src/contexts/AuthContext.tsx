'use client'
import {createContext, useContext, useState, ReactNode} from 'react'

export type Expense = {
  id:string, amount:number, date:string, category:string, notes:string, payment:string
}
type Profile = {name:string, email:string, expenses:Expense[]}
type Session = {user:Profile, key:CryptoKey, slot:string, salt:number[], version:string}
const encoder = new TextEncoder()
async function save(session:Session, user:Profile) {
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const data = await crypto.subtle.encrypt({name:'AES-GCM',iv}, session.key, encoder.encode(JSON.stringify(user)))
  const version = JSON.stringify({salt:session.salt,iv:Array.from(iv),data:Array.from(new Uint8Array(data))})
  if ((localStorage.getItem(session.slot) || '') !== session.version) throw Error('Profile changed')
  localStorage.setItem(session.slot,version)
  return {...session,user,version}
}
function useProfile(){
  const [session,setSession] = useState<Session|null>(null)
  async function unlock(email:string,password:string,name?:string){
    try {
      email=email.trim().toLowerCase()
      const slot='tracker:'+email
      const version=localStorage.getItem(slot) || ''
      if(name!==undefined ? version || !name.trim() : !version) return false
      const stored=version && JSON.parse(version)
      const salt=stored ? new Uint8Array(stored.salt) : crypto.getRandomValues(new Uint8Array(16))
      const material=await crypto.subtle.importKey('raw',encoder.encode(password),'PBKDF2',false,['deriveKey'])
      const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
      const user:Profile=stored ? JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt(
        {name:'AES-GCM',iv:new Uint8Array(stored.iv)},key,new Uint8Array(stored.data)
      ))) : {name:name!.trim(),email,expenses:[]}
      const next={user,key,slot,salt:Array.from(salt),version}
      setSession(stored ? next : await save(next,user))
      return true
    } catch {return false}
  }
  async function update(expenses:Expense[]){
    if(!session) throw Error('Locked')
    try {
      setSession(await save(session,{...session.user,expenses:expenses.sort((a,b)=>b.date.localeCompare(a.date))}))
    } catch(error){
      alert('Unable to save. Check storage or sign in again if another tab changed this profile.')
      throw error
    }
  }
  return {user:session?.user,login:unlock,register:(name:string,email:string,password:string)=>unlock(email,password,name),
    logout:()=>setSession(null),update}
}
const AuthContext=createContext<ReturnType<typeof useProfile>|null>(null)
export function AuthProvider({children}:{children:ReactNode}){
  return <AuthContext.Provider value={useProfile()}>{children}</AuthContext.Provider>
}
export function useAuth(){return useContext(AuthContext)!}
