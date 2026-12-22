import { Shell } from "./components/Shell";
import { DemoScreen } from "./screens/demo/DemoScreens";
import { AddItemForm } from "./screens/inventory/AddItemForm";
import { InstanceView } from "./screens/inventory/InstanceView";
import { ItemView } from "./screens/inventory/ItemView";
import { TemplateEditor } from "./screens/settings/TemplateEditor";
import { TemplateList } from "./screens/settings/TemplateList";
import { useAppState } from "./state/store";

export function App() {
  const { screen } = useAppState();
  return (
    <Shell>
      {screen.name === "settings" && <TemplateList selected={screen.selected} />}
      {screen.name === "editor" && <TemplateEditor />}
      {screen.name === "instance" && <InstanceView />}
      {screen.name === "add" && <AddItemForm />}
      {screen.name === "item" && <ItemView hrid={screen.hrid} />}
      {screen.name === "demo" && <DemoScreen page={screen.page} />}
    </Shell>
  );
}
