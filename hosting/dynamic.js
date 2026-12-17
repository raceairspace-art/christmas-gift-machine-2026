import {lazy,Suspense,createElement} from 'react'
export default function dynamic(load,options){
 const Component=lazy(load)
 return props=>createElement(Suspense,{fallback:options.loading()},createElement(Component,props))
}
