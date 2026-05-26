import type { JSX } from 'react'
import { Navigate, Outlet, createBrowserRouter } from 'react-router-dom'
import AdminPurchases from './Pages/Admin/AdminPurchases'
import AdminSettings from './Pages/Admin/AdminSettings'
import AdminProfessionals from './Pages/Admin/AllProfessionals'
import Login from './Pages/Authentication/Login'
import PasswordRecovery from './Pages/Authentication/PasswordRecovery'
import Register from './Pages/Authentication/Register'
import ResetPassword from './Pages/Authentication/ResetPassword'
import CreateDiet from './Pages/Diet/CreateDiet'
import DietPlan from './Pages/Diet/DietPlan'
import { ListDiets } from './Pages/Diet/ListDiets'
import CreateFeedback from './Pages/Feedback/create-feedback'
import HiringFlow from './Pages/HiringFlow'
import Home from './Pages/Home'
import Meetings from './Pages/Meetings/Meetings'
import ScheduleMeeting from './Pages/Meetings/ScheduleMeeting'
import NotFound from './Pages/Not-Found'
import ClientDetails from './Pages/Professionals/Client/ClientDetails'
import ClientManagement from './Pages/Professionals/ClientManagement'
import CreatePlan from './Pages/Professionals/Plan/CreatePlan'
import EditPlan from './Pages/Professionals/Plan/EditPlan'
import ProfessionalPlans from './Pages/Professionals/Plan/ProfessionalPlans'
import ProfessionalDashboard from './Pages/Professionals/ProfessionalDashboard'
import ProfessionalDetail from './Pages/Professionals/ProfessionalDetail'
import ProfessionalMetrics from './Pages/Professionals/ProfessionalMetrics'
import ProfessionalPayments from './Pages/Professionals/ProfessionalPayments'
import ProfessionalTasks from './Pages/Professionals/ProfessionalTasks'
import ProfessionalsList from './Pages/Professionals/ProfessionalsList'
import RegisterProfessional from './Pages/Professionals/RegisterProfessional'
import RelationshipManagement from './Pages/Professionals/RelationshipManagement'
import ProfessionalSettings from './Pages/Professionals/professionalSettings'
import Profile from './Pages/Profile'
import Progress from './Pages/Progress'
import PurchaseCancel from './Pages/Purchase/PurchaseCancel'
import PurchaseDetails from './Pages/Purchase/PurchaseDetails'
import PurchaseSuccess from './Pages/Purchase/PurchaseSuccess'
import Purchases from './Pages/Purchase/Purchases'
import ConnectGooglePage from './Pages/Settings/ConnectGoogle'
import MyInformationsSettings from './Pages/Settings/MyInformations'
import ThemeSettings from './Pages/Settings/ThemeSettings'
import CreateTraining from './Pages/Training/CreateTraining'
import { ListTrainings } from './Pages/Training/ListTrainings'
import TrainingWeekPlan from './Pages/Training/TrainingWeekPlan'
import { SubscriptionPlans } from './Pages/subscription-plans'
import { SubscriptionStatus } from './Pages/subscription-status'
import { ContainerRoot } from './components/Container'
import { AdminLayout } from './components/admin/admin-layout'
import { NotificationProvider } from './components/notifications/NotificationProvider'
import { ProfessionalLayout } from './components/professional/professional-layout'
import { ThemeProvider } from './components/providers/ThemeProvider'
import SettingsLayout from './components/settings/settings-layout'
import { useUserStore } from './store/user-store'

interface PrivateRouteProps {
  element: JSX.Element
}

const PrivateRoute = ({ element }: PrivateRouteProps) => {
  const { user } = useUserStore()
  return user ? element : <Navigate to="/login" />
}

const AdminRoute = ({ element }: PrivateRouteProps) => {
  const { user } = useUserStore()
  return user?.role === 'ADMIN' ? element : <Navigate to="/" />
}

const ProfessionalRoute = ({ element }: PrivateRouteProps) => {
  const { user } = useUserStore()
  return user ? (
    user.role === 'NUTRITIONIST' || user.role === 'TRAINER' ? (
      element
    ) : (
      <Navigate to="/professional/register" />
    )
  ) : (
    <Navigate to="/login" />
  )
}

const AuthRoutes = [
  { path: '/login', element: <Login /> },
  { path: '/register', element: <Register /> },
  { path: '/password-recovery', element: <PasswordRecovery /> },
  { path: '/reset-password', element: <ResetPassword /> },
]

const ProfessionalRoutes = [
  {
    path: '/professional/',
    element: <ProfessionalRoute element={<ProfessionalLayout />} />,
    children: [
      { path: 'professional-dashboard', element: <ProfessionalDashboard /> },
      { path: 'clients', element: <ClientManagement /> },
      { path: 'metrics', element: <ProfessionalMetrics /> },
      { path: 'meetings', element: <Meetings /> },
      { path: 'professional-plans', element: <ProfessionalPlans /> },
      { path: 'create-plan', element: <CreatePlan /> },
      { path: 'payments', element: <ProfessionalPayments /> },
      { path: 'edit-plan/:id', element: <EditPlan /> },
      { path: 'tasks', element: <ProfessionalTasks /> },
      { path: 'settings', element: <ProfessionalSettings /> },
    ],
  },
  {
    path: '/client',
    children: [{ path: ':clientId', element: <ClientDetails /> }],
  },
  {
    path: '/professional/register',
    element: <PrivateRoute element={<RegisterProfessional />} />,
  },
  { path: '/professional/list', element: <ProfessionalsList /> },
  { path: '/professional/:id', element: <ProfessionalDetail /> },
  { path: '/professional/hiring-flow', element: <HiringFlow /> },
]

const FeedbackRoutes = [
  {
    path: '/feedback/',
    children: [
      { path: 'create', element: <CreateFeedback /> },
      // { path: ':featureId', element: <FeedbackDetails /> },
      // { path: 'list', element: <FeedbackList /> }
    ],
  },
]

const SettingsRoutes = [
  {
    element: <SettingsLayout />,
    path: '/settings/',
    children: [
      {
        path: 'google-connect',
        element: <PrivateRoute element={<ConnectGooglePage />} />,
      },
      { path: 'theme', element: <PrivateRoute element={<ThemeSettings />} /> },
      {
        path: 'my-informations',
        element: <PrivateRoute element={<MyInformationsSettings />} />,
      },
    ],
  },
]

const TrainingRoutes = [
  {
    path: '/training/',
    children: [
      {
        path: ':trainingWeekId',
        element: <PrivateRoute element={<TrainingWeekPlan />} />,
      },
      {
        path: '',
        element: <PrivateRoute element={<TrainingWeekPlan />} />,
      },
      { path: 'list', element: <PrivateRoute element={<ListTrainings />} /> },
      {
        path: 'create',
        element: <PrivateRoute element={<CreateTraining />} />,
      },
    ],
  },
]

const DietRoutes = [
  {
    path: '/diet/',
    children: [
      { path: ':dietId', element: <PrivateRoute element={<DietPlan />} /> },
      { path: '', element: <PrivateRoute element={<DietPlan />} /> },
      { path: 'list', element: <PrivateRoute element={<ListDiets />} /> },
      { path: 'create', element: <PrivateRoute element={<CreateDiet />} /> },
    ],
  },
]

const AdminRoutes = [
  {
    path: '/admin/',
    element: <AdminRoute element={<AdminLayout />} />,
    children: [
      // { path: 'dashboard', element: <AdminDashboard /> },
      { path: 'professionals', element: <AdminProfessionals /> },
      { path: 'purchases', element: <AdminPurchases /> },
      { path: 'settings', element: <AdminSettings /> },
      { path: '', element: <Navigate to="/admin/dashboard" replace /> },
    ],
  },
]

const PurchaseRoutes = [
  {
    path: '/purchases',
    element: <PrivateRoute element={<Purchases />} />,
  },
  {
    path: '/purchases/:id',
    element: <PrivateRoute element={<PurchaseDetails />} />,
  },
  {
    path: '/purchase-success/:professionalId/:planId',
    element: <PrivateRoute element={<PurchaseSuccess />} />,
  },
  {
    path: '/purchase-cancel/:relationshipId',
    element: <PrivateRoute element={<PurchaseCancel />} />,
  },
  {
    path: '/professional-plans/:id',
    element: <PrivateRoute element={<ProfessionalPlans />} />,
  },
  {
    path: '/meetings',
    element: <PrivateRoute element={<Meetings />} />,
  },
  {
    path: '/schedule-meeting/:purchaseId',
    element: <PrivateRoute element={<ScheduleMeeting />} />,
  },
]

const GeneralRoutes = [
  { path: '/', element: <Home /> },
  { path: '/progress', element: <PrivateRoute element={<Progress />} /> },
  { path: '/profile', element: <PrivateRoute element={<Profile />} /> },
  {
    path: '/relationships',
    element: <PrivateRoute element={<RelationshipManagement />} />,
  },
  {
    path: '/subscription',
    element: <PrivateRoute element={<SubscriptionPlans />} />,
  },
  {
    path: '/subscription/status',
    element: <PrivateRoute element={<SubscriptionStatus />} />,
  },
  { path: '*', element: <NotFound /> },
]

export const router = createBrowserRouter([
  {
    path: '/',
    element: (
      <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
        <NotificationProvider>
          <ContainerRoot>
            <Outlet />
          </ContainerRoot>
        </NotificationProvider>
      </ThemeProvider>
    ),
    children: [
      ...AuthRoutes,
      ...ProfessionalRoutes,
      ...SettingsRoutes,
      ...TrainingRoutes,
      ...DietRoutes,
      ...PurchaseRoutes,
      ...GeneralRoutes,
      ...FeedbackRoutes,
      ...AdminRoutes,
    ],
  },
])
