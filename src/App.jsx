import { useMemo, useState } from 'react'
import { Routes, Route, useNavigate, Link } from 'react-router-dom'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Environment } from '@react-three/drei'

const initialOrder = {
  material: 'PLA',
  color: '#7c3aed',
  size: 'M',
  quality: 'Стандарт',
  quantity: 1,
}

const basePrice = 8250
const deliveryPrice = 1925

function App() {
  const navigate = useNavigate()
  const [user, setUser] = useState({ name: '', email: '', role: '', onboarded: false })
  const [interests, setInterests] = useState({ прототипы: false, детали: false, интерьер: false, сувениры: false })
  const [modelInfo, setModelInfo] = useState({ name: '', type: '', file: null, builder: false })
  const [settings, setSettings] = useState(initialOrder)
  const [payment, setPayment] = useState('card')
  const [statusIndex, setStatusIndex] = useState(0)
  const [builderObjects, setBuilderObjects] = useState([])
  const [rotation, setRotation] = useState(0.4)
  const [scale, setScale] = useState(1)

  const price = useMemo(() => {
    let cost = basePrice
    if (settings.material === 'ABS') cost += 2200
    if (settings.quality === 'Премиум') cost += 1750
    if (settings.quantity > 1) cost += (settings.quantity - 1) * 3150
    return cost
  }, [settings])

  const total = price + deliveryPrice

  const handleAuth = (role) => {
    setUser({ name: role === 'B2B' ? 'Команда 3D.Brand' : 'Алина', email: 'user@example.com', role, onboarded: false })
    navigate('/onboarding')
  }

  const uploadModel = (file) => {
    if (!file) return
    setModelInfo({ name: file.name, type: file.type || 'STL', file, builder: false })
    navigate('/settings')
  }

  const addShape = (shape) => {
    setBuilderObjects((prev) => [...prev, { id: crypto.randomUUID(), type: shape, color: settings.color, size: 1 + prev.length * 0.08 }])
  }

  const exportModel = () => {
    const data = {
      objects: builderObjects,
      settings,
      createdAt: new Date().toISOString(),
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = '3d-model.json'
    anchor.click()
    URL.revokeObjectURL(url)
  }

  const steps = [
    { label: 'Вход', path: '/auth' },
    { label: 'Роль', path: '/role' },
    { label: 'Онбординг', path: '/onboarding' },
    { label: 'Модель', path: '/upload' },
    { label: 'Параметры', path: '/settings' },
    { label: 'Оплата', path: '/payment' },
    { label: 'Трекинг', path: '/tracking' },
  ]

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">3D Print Studio</div>
        <div className="nav-links">
          <Link className="link-button" to="/">Главная</Link>
          <Link className="link-button" to="/upload">Загрузка</Link>
          <Link className="link-button" to="/builder">Конструктор</Link>
          <Link className="link-button" to="/dashboard">Дашборд</Link>
        </div>
      </header>

      <Routes>
        <Route path="/" element={<WelcomePage onStart={() => navigate('/auth')} />} />
        <Route path="/auth" element={<AuthPage onLogin={handleAuth} />} />
        <Route path="/role" element={<RolePage onChoose={handleAuth} />} />
        <Route path="/onboarding" element={<OnboardingPage user={user} interests={interests} setInterests={setInterests} onContinue={() => { setUser((u) => ({ ...u, onboarded: true })); navigate('/upload') }} />} />
        <Route path="/upload" element={<UploadPage modelInfo={modelInfo} onUpload={uploadModel} onUseBuilder={() => { setModelInfo({ ...modelInfo, builder: true }); navigate('/builder') }} />} />
        <Route path="/builder" element={<BuilderPage builderObjects={builderObjects} rotation={rotation} scale={scale} setRotation={setRotation} setScale={setScale} addShape={addShape} exportModel={exportModel} />} />
        <Route path="/settings" element={<SettingsPage settings={settings} setSettings={setSettings} price={price} total={total} onNext={() => navigate('/payment')} />} />
        <Route path="/payment" element={<PaymentPage payment={payment} setPayment={setPayment} total={total} onPay={() => { setStatusIndex(1); navigate('/tracking') }} />} />
        <Route path="/tracking" element={<TrackingPage statusIndex={statusIndex} setStatusIndex={setStatusIndex} />} />
        <Route path="/dashboard" element={<DashboardPage user={user} />} />
        <Route path="/support" element={<SupportPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>

      <div className="page" style={{ marginTop: '26px' }}>
        <div className="stepper">
          {steps.map((step) => (
            <div key={step.label} className={`step ${window.location.pathname === step.path ? 'active' : ''}`}>
              {step.label}
            </div>
          ))}
        </div>
        <div className="small-info">Система поддерживает B2C и B2B поток, конвертацию цен в тенге и простую навигацию между этапами заказа.</div>
      </div>
    </div>
  )
}

function WelcomePage({ onStart }) {
  return (
    <div className="page hero">
      <div>
        <span className="badge">Платформа 3D-печати</span>
        <h1>Создайте, настройте и запустите печать модели прямо из браузера</h1>
        <p>Интерактивное MVP с онбордингом, загрузкой STL/OBJ/Blender, 3D-конструктором, расчётом стоимости на тенге, оплатой и трекингом заказа.</p>
        <div className="footer-nav">
          <button className="primary-button" onClick={onStart}>Начать</button>
          <Link className="secondary-button" to="/dashboard">Посмотреть дашборд</Link>
        </div>
      </div>
      <div className="grid-3">
        <div className="card"><h3>Онбординг</h3><p>Персонализация для частных пользователей и брендов с рекомендациями по материалу.</p></div>
        <div className="card"><h3>3D-конструктор</h3><p>Соберите базовую модель из куба, сферы, цилиндра и пирамиды, затем экспортируйте для печати.</p></div>
        <div className="card"><h3>Контроль заказа</h3><p>Статусы производства, отслеживание, аналитика и поддержка с AI-чатом.</p></div>
      </div>
    </div>
  )
}

function AuthPage({ onLogin }) {
  return (
    <div className="page">
      <h2>Вход и регистрация</h2>
      <p className="small-info">Выберите удобный способ входа: Email, Google или VK.</p>
      <div className="grid-3" style={{ marginTop: '24px' }}>
        <div className="card"><h3>Почта</h3><p>Используйте e-mail для обычного доступа.</p><button className="primary-button" onClick={() => onLogin('B2C')}>Войти с Email</button></div>
        <div className="card"><h3>Google</h3><p>Быстрый вход через Google аккаунт.</p><button className="primary-button" onClick={() => onLogin('B2C')}>Google</button></div>
        <div className="card"><h3>VK</h3><p>Авторизация через VK для удобства.</p><button className="primary-button" onClick={() => onLogin('B2C')}>VK</button></div>
      </div>
      <div style={{ marginTop: '24px' }}>
        <p className="small-info">Если вы бизнес-пользователь, выберите роль на следующем шаге.</p>
        <button className="secondary-button" onClick={() => onLogin('B2B')}>Войти как B2B</button>
      </div>
    </div>
  )
}

function RolePage({ onChoose }) {
  return (
    <div className="page">
      <h2>Выберите роль</h2>
      <p className="small-info">B2C для частных заказов, B2B для брендов и корпоративных клиентов.</p>
      <div className="grid-3" style={{ marginTop: '24px' }}>
        <div className="card"><h3>B2C</h3><p>Простые заказы, личный кабинет и история печати.</p><button className="primary-button" onClick={() => onChoose('B2C')}>Выбрать B2C</button></div>
        <div className="card"><h3>B2B</h3><p>Счёт для компании, отчёты и личный менеджер.</p><button className="primary-button" onClick={() => onChoose('B2B')}>Выбрать B2B</button></div>
      </div>
    </div>
  )
}

function OnboardingPage({ user, interests, setInterests, onContinue }) {
  return (
    <div className="page">
      <h2>Онбординг</h2>
      <p className="small-info">Расскажите нам о проектах, чтобы получить рекомендации.</p>
      <div className="grid-3" style={{ marginTop: '24px' }}>
        {Object.keys(interests).map((item) => (
          <button key={item} className={`secondary-button ${interests[item] ? 'active' : ''}`} style={{ width: '100%', textAlign: 'left' }} onClick={() => setInterests((prev) => ({ ...prev, [item]: !prev[item] }))}>{item}</button>
        ))}
      </div>
      <div className="footer-nav">
        <button className="primary-button" onClick={onContinue}>Продолжить</button>
      </div>
    </div>
  )
}

function UploadPage({ modelInfo, onUpload, onUseBuilder }) {
  return (
    <div className="page">
      <h2>Загрузка модели</h2>
      <p className="small-info">Загрузите STL, OBJ или Blender-файл. Если хотите, создайте модель в конструкторе.</p>
      <div className="grid-3" style={{ marginTop: '24px' }}>
        <div className="card">
          <h3>Загрузить файл</h3>
          <p>Поддерживаются STL, OBJ, BLEND. Автопроверка формы выполняется автоматически.</p>
          <input type="file" accept=".stl,.obj,.blend" onChange={(e) => onUpload(e.target.files?.[0])} />
          {modelInfo.name && <p style={{ marginTop: '12px' }}>Файл: {modelInfo.name}</p>}
        </div>
        <div className="card">
          <h3>3D-конструктор</h3>
          <p>Создайте базовую модель прямо в браузере и экспортируйте её для печати.</p>
          <button className="primary-button" onClick={onUseBuilder}>Перейти в конструктор</button>
        </div>
      </div>
    </div>
  )
}

function BuilderPage({ builderObjects, rotation, scale, setRotation, setScale, addShape, exportModel }) {
  return (
    <div className="page">
      <h2>3D-конструктор</h2>
      <p className="small-info">Добавляйте фигуры, задавайте цвет, вращайте рабочую область и экспортируйте модель.</p>
      <div className="grid-3" style={{ gap: '24px' }}>
        <div className="model-preview">
          <Canvas camera={{ position: [3, 3, 6], fov: 45 }}>
            <ambientLight intensity={0.65} />
            <directionalLight position={[5, 5, 5]} intensity={1.1} />
            <Environment preset="city" />
            <group rotation={[0, rotation, 0]} scale={scale}>
              {builderObjects.length === 0 && (
                <mesh rotation={[0.3, 0.7, 0]}>
                  <torusKnotGeometry args={[0.8, 0.28, 128, 32]} />
                  <meshStandardMaterial color="#7c3aed" roughness={0.3} metalness={0.35} />
                </mesh>
              )}
              {builderObjects.map((item, index) => {
                const position = [index * 1.3 - (builderObjects.length - 1) * 0.65, 0, 0]
                return (
                  <mesh key={item.id} position={position}>
                    {item.type === 'cube' && <boxGeometry args={[1, 1, 1]} />}
                    {item.type === 'sphere' && <sphereGeometry args={[0.7, 32, 32]} />}
                    {item.type === 'cylinder' && <cylinderGeometry args={[0.6, 0.6, 1.2, 32]} />}
                    {item.type === 'pyramid' && <coneGeometry args={[0.9, 1.2, 4]} />}
                    <meshStandardMaterial color={item.color} roughness={0.25} metalness={0.35} />
                  </mesh>
                )
              })}
            </group>
            <OrbitControls enablePan={true} enableZoom={true} enableRotate={true} />
          </Canvas>
        </div>
        <div className="controls">
          <div className="card">
            <h3>Фигуры</h3>
            <div className="footer-nav">
              <button className="secondary-button" onClick={() => addShape('cube')}>Куб</button>
              <button className="secondary-button" onClick={() => addShape('sphere')}>Сфера</button>
              <button className="secondary-button" onClick={() => addShape('cylinder')}>Цилиндр</button>
              <button className="secondary-button" onClick={() => addShape('pyramid')}>Пирамида</button>
            </div>
          </div>
          <div className="card">
            <h3>Вид</h3>
            <div className="field">
              <label>Поворот</label>
              <input type="range" min="0" max="6.28" step="0.08" value={rotation} onChange={(e) => setRotation(Number(e.target.value))} />
            </div>
            <div className="field">
              <label>Масштаб</label>
              <input type="range" min="0.7" max="1.6" step="0.05" value={scale} onChange={(e) => setScale(Number(e.target.value))} />
            </div>
          </div>
          <div className="card">
            <h3>Экспорт</h3>
            <p>Сохраните созданную 3D-модель для дальнейшей настройки печати.</p>
            <button className="primary-button" onClick={exportModel}>Экспортировать модель</button>
          </div>
        </div>
      </div>
    </div>
  )
}

function SettingsPage({ settings, setSettings, price, total, onNext }) {
  return (
    <div className="page">
      <h2>Настройка печати</h2>
      <p className="small-info">Выберите материал, цвет, качество и количество для корректного расчёта заказа.</p>
      <div className="grid-3" style={{ marginTop: '24px' }}>
        <div className="field"><label>Материал</label><select value={settings.material} onChange={(e) => setSettings((prev) => ({ ...prev, material: e.target.value }))}><option>PLA</option><option>ABS</option><option>Пластик PETG</option></select></div>
        <div className="field"><label>Цвет</label><select value={settings.color} onChange={(e) => setSettings((prev) => ({ ...prev, color: e.target.value }))}><option value="#7c3aed">Фиолетовый</option><option value="#ec4899">Розовый</option><option value="#2dd4bf">Бирюзовый</option><option value="#f97316">Оранжевый</option></select></div>
        <div className="field"><label>Размер</label><select value={settings.size} onChange={(e) => setSettings((prev) => ({ ...prev, size: e.target.value }))}><option>S</option><option>M</option><option>L</option></select></div>
      </div>
      <div className="grid-3" style={{ marginTop: '18px' }}>
        <div className="field"><label>Качество</label><select value={settings.quality} onChange={(e) => setSettings((prev) => ({ ...prev, quality: e.target.value }))}><option>Стандарт</option><option>Премиум</option></select></div>
        <div className="field"><label>Количество</label><input type="number" min="1" value={settings.quantity} onChange={(e) => setSettings((prev) => ({ ...prev, quantity: Number(e.target.value) }))} /></div>
      </div>
      <div className="card" style={{ marginTop: '24px' }}>
        <h3>Итог заказа</h3>
        <p>Базовая стоимость: {price.toLocaleString('ru-RU')} ₸</p>
        <p>Доставка: {deliveryPrice.toLocaleString('ru-RU')} ₸</p>
        <p style={{ marginTop: '12px', fontWeight: 700 }}>Итого: {total.toLocaleString('ru-RU')} ₸</p>
      </div>
      <div className="footer-nav" style={{ marginTop: '24px' }}>
        <button className="primary-button" onClick={onNext}>Перейти к оплате</button>
      </div>
    </div>
  )
}

function PaymentPage({ payment, setPayment, total, onPay }) {
  return (
    <div className="page">
      <h2>Оплата</h2>
      <p className="small-info">Выберите удобный способ: карты, Apple Pay, Google Pay или счёт для B2B.</p>
      <div className="grid-3" style={{ marginTop: '24px' }}>
        {['card', 'apple', 'google', 'invoice'].map((method) => (
          <button key={method} className={`secondary-button ${payment === method ? 'active' : ''}`} style={{ width: '100%' }} onClick={() => setPayment(method)}>{method === 'card' ? 'Картой' : method === 'apple' ? 'Apple Pay' : method === 'google' ? 'Google Pay' : 'Счёт для B2B'}</button>
        ))}
      </div>
      <div className="card" style={{ marginTop: '24px' }}>
        <h3>Сумма к оплате</h3>
        <p style={{ fontSize: '1.5rem', fontWeight: 700 }}>{total.toLocaleString('ru-RU')} ₸</p>
      </div>
      <div className="footer-nav" style={{ marginTop: '24px' }}>
        <button className="primary-button" onClick={onPay}>Оплатить</button>
      </div>
    </div>
  )
}

function TrackingPage({ statusIndex, setStatusIndex }) {
  const statuses = [
    { title: 'Оформление', desc: 'Заказ создан, ждёт подтверждения.' },
    { title: 'Производство', desc: 'Модель проходит подготовку и печать.' },
    { title: 'Контроль', desc: 'Качество проверяется перед отправкой.' },
    { title: 'Доставка', desc: 'Отправлено, ожидайте прибытия.' },
  ]

  return (
    <div className="page">
      <h2>Трекинг заказа</h2>
      <p className="small-info">Следите за статусом производства и доставки.</p>
      <div className="status-list">
        {statuses.map((status, index) => (
          <div key={status.title} className={`status-item ${index <= statusIndex ? 'active' : ''}`}>
            <span className="status-dot" />
            <div>
              <strong>{status.title}</strong>
              <p style={{ margin: '6px 0 0' }}>{status.desc}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="footer-nav" style={{ marginTop: '20px' }}>
        <button className="secondary-button" onClick={() => setStatusIndex((prev) => Math.max(0, prev - 1))}>Назад</button>
        <button className="primary-button" onClick={() => setStatusIndex((prev) => Math.min(statuses.length - 1, prev + 1))}>Обновить статус</button>
      </div>
    </div>
  )
}

function DashboardPage({ user }) {
  const isB2B = user.role === 'B2B'
  return (
    <div className="page">
      <h2>Дашборд</h2>
      <p className="small-info">Персональный обзор заказов, аналитика и поддержка.</p>
      <div className="grid-3" style={{ marginTop: '24px' }}>
        <div className="stat-card"><h4>Активные заказы</h4><p>2 заказа в производстве, 1 заказ на доставке.</p></div>
        <div className="stat-card"><h4>Средний чек</h4><p>13 200 ₸ за модель с учетом материалов.</p></div>
        <div className="stat-card"><h4>Скорость</h4><p>Рекомендуем печать в режиме «Стандарт» для баланса цены и качества.</p></div>
      </div>
      {isB2B ? (
        <div className="grid-3" style={{ marginTop: '24px' }}>
          <div className="stat-card"><h4>Отчёты</h4><p>Потребление материалов за неделю, заказы клиентов и бюджет.</p></div>
          <div className="stat-card"><h4>Менеджер</h4><p>Личный контакт: support@3dprintpro.kz</p></div>
        </div>
      ) : (
        <div className="card" style={{ marginTop: '24px' }}>
          <h3>История заказов</h3>
          <p>В прошлом месяце вы распечатали 3 прототипа для дома и подарков.</p>
        </div>
      )}
      <div className="footer-nav" style={{ marginTop: '24px' }}>
        <Link className="secondary-button" to="/support">Поддержка</Link>
      </div>
    </div>
  )
}

function SupportPage() {
  return (
    <div className="page">
      <h2>Поддержка</h2>
      <p className="small-info">AI-чат и контакт менеджера доступны для B2B пользователей.</p>
      <div className="card" style={{ marginTop: '24px' }}>
        <h3>AI-чат</h3>
        <p>Задайте вопрос о материале, сроках или вариантах печати.</p>
        <textarea rows="5" placeholder="Напишите сообщение..." style={{ width: '100%', marginTop: '14px' }} />
        <button className="primary-button" style={{ marginTop: '16px' }}>Отправить</button>
      </div>
      <div className="card" style={{ marginTop: '24px' }}>
        <h3>Личный менеджер</h3>
        <p>support@3dprintpro.kz</p>
      </div>
    </div>
  )
}

function NotFoundPage() {
  return (
    <div className="page">
      <h2>Страница не найдена</h2>
      <p className="small-info">Перейдите на главную или используйте меню для навигации.</p>
      <div className="footer-nav"><Link className="primary-button" to="/">Главная</Link></div>
    </div>
  )
}

export default App
