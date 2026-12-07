/* THIS FILE WAS GENERATED AUTOMATICALLY BY PAYLOAD. MODIFY AT YOUR OWN RISK. */
import config from '@payload-config'
import '@payloadcms/next/css'
import type { ServerFunctionClient } from 'payload'
import {
  generatePayloadViewport,
  handleServerFunctions,
  RootLayout,
} from '@payloadcms/next/layouts'
import React from 'react'

import { importMap } from './admin/importMap.js'
import './custom.css'

export const generateViewport = generatePayloadViewport

type Args = {
  children: React.ReactNode
}

const serverFunction: ServerFunctionClient = async function (args) {
  'use server'
  return handleServerFunctions({
    ...args,
    config,
    importMap,
  })
}

const Layout = ({ children }: Args) => (
  <RootLayout config={config} importMap={importMap} serverFunction={serverFunction}>
    {children}
    <div style={{position:'fixed',right:12,bottom:80,zIndex:9999,display:'flex',gap:8}}>
      <a href="/staff" style={{background:'#101f39',color:'#fff',padding:'10px 14px',borderRadius:999,fontWeight:700,fontSize:14,textDecoration:'none'}}>Staff</a>
      <a href="/" style={{background:'#d90016',color:'#fff',padding:'10px 14px',borderRadius:999,fontWeight:700,fontSize:14,textDecoration:'none'}}>Shop</a>
    </div>
  </RootLayout>
)

export default Layout
