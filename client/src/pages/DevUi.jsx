import LostView from '../components/finder/LostView'

export default function DevUiRoute() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-paper p-4">
      <h1 className="text-3xl font-bold absolute top-4">Dev UI</h1>
      <LostView pet={ {name: "Burek" }}/>
    </div>
  )
}