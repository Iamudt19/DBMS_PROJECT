import { useEffect, useRef } from 'react'
import { Client } from '@stomp/stompjs'
import SockJS from 'sockjs-client'
import { getToken } from '../context/AuthContext'

export function useWebSocket({ onIncident, onAlert, onResource, onTeam } = {}) {
  const clientRef = useRef(null)
  
  // Keep latest callbacks in refs so we don't recreate connection on callback changes
  const callbacksRef = useRef({ onIncident, onAlert, onResource, onTeam })
  callbacksRef.current = { onIncident, onAlert, onResource, onTeam }

  useEffect(() => {
    const token = getToken()
    const client = new Client({
      webSocketFactory: () => {
        try {
          const wsProto = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
          const wsUrl = `${wsProto}//${window.location.host}/ws`
          console.log('[useWebSocket] Attempting native WebSocket connection to:', wsUrl)
          return new WebSocket(wsUrl)
        } catch (err) {
          console.warn('[useWebSocket] Native WebSocket init failed, falling back to SockJS:', err)
          return new SockJS('/ws')
        }
      },
      connectHeaders: {
        Authorization: `Bearer ${token}`,
      },
      reconnectDelay: 5000,
      onConnect: () => {
        client.subscribe('/topic/incidents', msg => {
          try {
            const cb = callbacksRef.current.onIncident
            if (cb) cb(JSON.parse(msg.body))
          } catch (e) {
            console.error('onIncident error', e)
          }
        })
        client.subscribe('/topic/alerts', msg => {
          try {
            const cb = callbacksRef.current.onAlert
            if (cb) cb(JSON.parse(msg.body))
          } catch (e) {
            console.error('onAlert error', e)
          }
        })
        client.subscribe('/topic/resources', msg => {
          try {
            const cb = callbacksRef.current.onResource
            if (cb) cb(JSON.parse(msg.body))
          } catch (e) {
            console.error('onResource error', e)
          }
        })
        client.subscribe('/topic/teams', msg => {
          try {
            const cb = callbacksRef.current.onTeam
            if (cb) cb(JSON.parse(msg.body))
          } catch (e) {
            console.error('onTeam error', e)
          }
        })
      },
      onDisconnect: () => console.log('WS disconnected'),
      onStompError: (frame) => console.error('STOMP error', frame),
    })

    client.activate()
    clientRef.current = client

    return () => {
      if (clientRef.current) {
        clientRef.current.deactivate()
      }
    }
  }, [])

  return clientRef
}
