import ChatContainer from "./components/Chat/ChatContainer";
import { Toaster } from "react-hot-toast";

export default function App() {
  return (
    <>
      <ChatContainer />
      <Toaster position="top-right" />
    </>
  );
}
