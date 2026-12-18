import ProtectedRoute from './components/ProtectedRoute'
import ConnectPage from './pages/ConnectPage'
import { Route, Routes } from 'react-router'
import AppLayout from './components/AppLayout'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import { lazy } from 'react'
import NotFoundPage from './pages/NotFoundPage'
import './App.css'

const EventsPage = lazy(() => import('./pages/EventsPage'))
const EventCreatePage = lazy(() => import('./pages/EventCreatePage'))
const EventEditPage = lazy(() => import('./pages/EventEditPage'))
const EventDetailPage = lazy(() => import('./pages/EventDetailPage'))
const RecordsPage = lazy(() => import('./pages/RecordsPage'))
const TrashPage = lazy(() => import('./pages/TrashPage'))

function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<HomePage />} />
        <Route path="login" element={<LoginPage />} />
        <Route element={<ProtectedRoute />}>
          <Route path="connect" element={<ConnectPage />} />
          <Route path="events" element={<EventsPage />} />
          <Route path="events/new" element={<EventCreatePage />} />
          <Route path="events/:id" element={<EventDetailPage />} />
          <Route path="events/:id/edit" element={<EventEditPage />} />
          <Route path="records" element={<RecordsPage />} />
          <Route path="trash" element={<TrashPage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default App
