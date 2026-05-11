import { SimulationLayout } from "./components/layout/SimulationLayout";
import { PixelStreamingProvider } from "./pixel-streaming/PixelStreamingProvider";
import "./styles.css";

export default function App() {
  return (
    <PixelStreamingProvider>
      <SimulationLayout />
    </PixelStreamingProvider>
  );
}
