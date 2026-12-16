import { NavLink } from 'react-router'

export default function Navigation() {
  return (
    <nav aria-label="주요 메뉴">
      <NavLink to="/" end>홈</NavLink>
      <NavLink to="/events">우리 일정</NavLink>
      <NavLink to="/records">함께한 약속</NavLink>
      <NavLink to="/trash">휴지통</NavLink>
    </nav>
  )
}
