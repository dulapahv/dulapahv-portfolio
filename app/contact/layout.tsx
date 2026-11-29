import { Footer } from "@/components/footer";
import { ViewAsAgent } from "@/components/view-as-agent";

export default function Layout({ children }: LayoutProps<"/contact">) {
  return (
    <>
      {children}
      <div className="mx-auto max-w-3xl">
        <Footer>
          <ViewAsAgent />
        </Footer>
      </div>
    </>
  );
}
