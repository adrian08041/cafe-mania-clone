import { useGameStore } from "./stores/gameStore";
import { GameScreen } from "./ui/screens/GameScreen";
import { MainMenu } from "./ui/screens/MainMenu";
import { ShopScreen } from "./ui/screens/ShopScreen";

function App() {
  const phase = useGameStore((s) => s.phase);

  switch (phase) {
    case "menu":
      return <MainMenu />;
    case "playing":
      return <GameScreen />;
    case "shop":
      return <GameScreen />;
    case "level-up":
      // Level-up é tratado como modal dentro do GameScreen
      return <GameScreen />;
    default:
      return <MainMenu />;
  }
}

export default App;
