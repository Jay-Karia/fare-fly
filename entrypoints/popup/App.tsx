import { Button } from "@heroui/react";
function App() {
    return (
        <div className="w-112.5 aspect-square h-full">
            <Button onPress={() => console.log("Button pressed")}>
                Click me
            </Button>
        </div>
    );
}

export default App;
