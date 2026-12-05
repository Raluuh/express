import AppRouter from "./app/router/AppRouter.jsx";
import CurrencyProvider from "./app/providers/CurrencyProvider.jsx";

export default function App() {
  return (
    <CurrencyProvider>
      <AppRouter />
    </CurrencyProvider>
  );
}
