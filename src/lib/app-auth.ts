import {cookies} from 'next/headers'
import {getPayload} from 'payload'
import config from '@payload-config'

export const shopPayload = () => getPayload({config})
export function createAppAuth(collection:'users') {
  return {
    async current() {
      const token = (await cookies()).get('app-session')?.value
      if (!token) return null
      const {user} = await (await shopPayload()).auth({headers:new Headers({Authorization:`JWT ${token}`})})
      return user?.collection===collection ? user : null
    },
    async login(email:string,password:string,remember:boolean) {
      const {token} = await (await shopPayload()).login({collection,data:{email,password},overrideAccess:false})
      if (!token) throw new Error('Sign-in failed.')
      ;(await cookies()).set('app-session',token,{httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV==='production',path:'/',...(remember?{maxAge:604800}:{})})
    },
    async logout(){(await cookies()).delete('app-session')},
  }
}
export const appAuth = createAppAuth('users')
