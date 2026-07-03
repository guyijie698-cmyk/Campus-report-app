import Layout from '../components/Layout'
import ReportList from '../components/ReportList'

export default function HomePage() {
  return (
    <Layout>
      <h2>Submitted Reports</h2>
      <ReportList />
    </Layout>
  )
}
