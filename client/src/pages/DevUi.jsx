import FounderView from '../components/finder/FoundView'

export default function DevUiRoute() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-paper p-4">
      <h1 className="text-3xl font-bold absolute top-4">Dev UI</h1>
      <FounderView pet={{ name: "Burek" }} phone="123456789" />
    </div>
  )
}