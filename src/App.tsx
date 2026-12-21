import { Shell } from "./components/Shell";
import { TemplateEditor } from "./screens/settings/TemplateEditor";
import { TemplateList } from "./screens/settings/TemplateList";
import { useAppState } from "./state/store";

export function App() {
  const { screen } = useAppState();
  return (
    <Shell>
      {screen.name === "settings" && <TemplateList />}
      {screen.name === "editor" && <TemplateEditor />}
      {screen.name !== "settings" && screen.name !== "editor" && <p>This screen is rebuilt in work package 3.</p>}
    </Shell>
  );
}
