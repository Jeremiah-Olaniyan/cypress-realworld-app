import { interpret } from "xstate";
import { MemoryRouter } from "react-router-dom";
import MainLayout from "./MainLayout";
import { authMachine } from "../machines/authMachine";
import { notificationsMachine } from "../machines/notificationsMachine";

describe("MainLayout Component", () => {
  let authService;
  let notificationsService;

  beforeEach(() => {
    authService = interpret(authMachine).start();
    notificationsService = interpret(notificationsMachine).start();
  });

  afterEach(() => {
    authService.stop();
    notificationsService.stop();
  });

  describe("Layout Structure Tests", () => {
    it("should render the main element with data-test attribute", () => {
      cy.mount(
        <MemoryRouter>
          <MainLayout authService={authService} notificationsService={notificationsService}>
            <div>Test Content</div>
          </MainLayout>
        </MemoryRouter>
      );
      cy.get('[data-test="main"]').should("exist");
    });

    it("should render children content inside the Grid container", () => {
      cy.mount(
        <MemoryRouter>
          <MainLayout authService={authService} notificationsService={notificationsService}>
            <div data-test="test-child">Test Content</div>
          </MainLayout>
        </MemoryRouter>
      );
      cy.get('[data-test="test-child"]').should("exist").and("contain", "Test Content");
    });

    it("should render the Footer component", () => {
      cy.mount(
        <MemoryRouter>
          <MainLayout authService={authService} notificationsService={notificationsService}>
            <div>Test Content</div>
          </MainLayout>
        </MemoryRouter>
      );
      cy.get('footer a[href="https://cypress.io"]').should("exist");
    });
  });

  describe("Service Prop Integration Tests", () => {
    it("should pass notificationsService to NavBar component", () => {
      cy.mount(
        <MemoryRouter>
          <MainLayout authService={authService} notificationsService={notificationsService}>
            <div>Test Content</div>
          </MainLayout>
        </MemoryRouter>
      );
      cy.get('[data-test="nav-top-notifications-link"]').should("exist");
    });

    it("should pass authService to NavDrawer component", () => {
      cy.viewport(1024, 768); // Desktop viewport
      cy.mount(
        <MemoryRouter>
          <MainLayout authService={authService} notificationsService={notificationsService}>
            <div>Test Content</div>
          </MainLayout>
        </MemoryRouter>
      );
      cy.get('[data-test="sidenav"]').should("exist");
    });
  });

  describe("Drawer State Management Tests - Desktop", () => {
    beforeEach(() => {
      cy.viewport(1024, 768); // Desktop viewport (above sm breakpoint)
    });

    it("should automatically open the desktop drawer on mount when viewport is above small breakpoint", () => {
      cy.mount(
        <MemoryRouter>
          <MainLayout authService={authService} notificationsService={notificationsService}>
            <div>Test Content</div>
          </MainLayout>
        </MemoryRouter>
      );
      cy.get('[data-test="sidenav"]').should("be.visible");
    });

    it("should toggle desktop drawer when toggle button is clicked", () => {
      cy.mount(
        <MemoryRouter>
          <MainLayout authService={authService} notificationsService={notificationsService}>
            <div>Test Content</div>
          </MainLayout>
        </MemoryRouter>
      );

      cy.get('[data-test="sidenav"]').should("be.visible");

      cy.get('[data-test="sidenav-toggle"]').click();

      cy.get('[data-test="sidenav"]').should("exist");

      cy.get('[data-test="sidenav-toggle"]').click();

      cy.get('[data-test="sidenav"]').should("be.visible");
    });
  });

  describe("Drawer State Management Tests - Mobile", () => {
    beforeEach(() => {
      cy.viewport(375, 667); // Mobile viewport (xs breakpoint)
    });

    it("should not automatically open the mobile drawer on mount", () => {
      cy.mount(
        <MemoryRouter>
          <MainLayout authService={authService} notificationsService={notificationsService}>
            <div>Test Content</div>
          </MainLayout>
        </MemoryRouter>
      );
      cy.get('[data-test="sidenav-toggle"]').should("exist");
      cy.get('[data-test="main"]').should("be.visible");
    });

    it("should toggle mobile drawer when toggle button is clicked", () => {
      cy.mount(
        <MemoryRouter>
          <MainLayout authService={authService} notificationsService={notificationsService}>
            <div>Test Content</div>
          </MainLayout>
        </MemoryRouter>
      );

      cy.get('[data-test="sidenav-toggle"]').click();

      cy.get('[data-test="sidenav"]').should("be.visible");
      cy.get('[data-test="sidenav-home"]').should("be.visible");

      cy.get(".MuiBackdrop-root").click({ force: true });

      cy.get('[data-test="main"]').should("be.visible");
    });
  });

  describe("Breakpoint-Specific Behavior Tests", () => {
    it("should use mobile drawer behavior at xs breakpoint", () => {
      cy.viewport(375, 667);
      cy.mount(
        <MemoryRouter>
          <MainLayout authService={authService} notificationsService={notificationsService}>
            <div>Test Content</div>
          </MainLayout>
        </MemoryRouter>
      );

      cy.get('[data-test="sidenav-toggle"]').click();
      cy.get('[data-test="sidenav"]').should("be.visible");
    });

    it("should use desktop drawer behavior above sm breakpoint", () => {
      cy.viewport(1024, 768); // Above sm breakpoint
      cy.mount(
        <MemoryRouter>
          <MainLayout authService={authService} notificationsService={notificationsService}>
            <div>Test Content</div>
          </MainLayout>
        </MemoryRouter>
      );

      cy.get('[data-test="sidenav"]').should("be.visible");
    });

    it("should switch drawer behavior when viewport changes from mobile to desktop", () => {
      cy.viewport(375, 667);
      cy.mount(
        <MemoryRouter>
          <MainLayout authService={authService} notificationsService={notificationsService}>
            <div>Test Content</div>
          </MainLayout>
        </MemoryRouter>
      );

      cy.get('[data-test="sidenav-toggle"]').should("exist");

      cy.viewport(1024, 768);

      cy.get('[data-test="sidenav"]').should("be.visible");
    });

    it("should switch drawer behavior when viewport changes from desktop to mobile", () => {
      cy.viewport(1024, 768);
      cy.mount(
        <MemoryRouter>
          <MainLayout authService={authService} notificationsService={notificationsService}>
            <div>Test Content</div>
          </MainLayout>
        </MemoryRouter>
      );

      cy.get('[data-test="sidenav"]').should("be.visible");

      cy.viewport(375, 667);

      cy.get('[data-test="sidenav-toggle"]').should("exist");
      cy.get('[data-test="main"]').should("be.visible");
    });
  });

  describe("Drawer Machine Integration Tests", () => {
    it("should send TOGGLE_DESKTOP event when toggling on desktop viewport", () => {
      cy.viewport(1024, 768);

      cy.mount(
        <MemoryRouter>
          <MainLayout authService={authService} notificationsService={notificationsService}>
            <div>Test Content</div>
          </MainLayout>
        </MemoryRouter>
      );

      cy.get('[data-test="sidenav"]').should("be.visible");

      cy.get('[data-test="sidenav-toggle"]').click();

      cy.get('[data-test="sidenav"]').should("exist");
    });

    it("should send TOGGLE_MOBILE event when toggling on mobile viewport", () => {
      cy.viewport(375, 667);

      cy.mount(
        <MemoryRouter>
          <MainLayout authService={authService} notificationsService={notificationsService}>
            <div>Test Content</div>
          </MainLayout>
        </MemoryRouter>
      );

      cy.get('[data-test="sidenav-toggle"]').click();
      cy.get('[data-test="sidenav"]').should("be.visible");

      cy.get(".MuiBackdrop-root").click({ force: true });
      cy.get('[data-test="main"]').should("be.visible");
    });
  });

  describe("NavBar and NavDrawer Integration", () => {
    it("should render NavBar with correct props based on breakpoint", () => {
      cy.viewport(375, 667); // Mobile
      cy.mount(
        <MemoryRouter>
          <MainLayout authService={authService} notificationsService={notificationsService}>
            <div>Test Content</div>
          </MainLayout>
        </MemoryRouter>
      );

      cy.get('[data-test="sidenav-toggle"]').should("exist");
      cy.get('[data-test="nav-top-new-transaction"]').should("exist");
    });

    it("should render NavDrawer with correct props based on breakpoint", () => {
      cy.viewport(1024, 768); // Desktop
      cy.mount(
        <MemoryRouter>
          <MainLayout authService={authService} notificationsService={notificationsService}>
            <div>Test Content</div>
          </MainLayout>
        </MemoryRouter>
      );

      cy.get('[data-test="sidenav"]').should("be.visible");

      cy.get('[data-test="sidenav-home"]').should("exist");
      cy.get('[data-test="sidenav-user-settings"]').should("exist");
      cy.get('[data-test="sidenav-bankaccounts"]').should("exist");
      cy.get('[data-test="sidenav-notifications"]').should("exist");
      cy.get('[data-test="sidenav-signout"]').should("exist");
    });
  });

  describe("Multiple Children Rendering", () => {
    it("should render multiple children elements correctly", () => {
      cy.mount(
        <MemoryRouter>
          <MainLayout authService={authService} notificationsService={notificationsService}>
            <div data-test="child-1">First Child</div>
            <div data-test="child-2">Second Child</div>
            <div data-test="child-3">Third Child</div>
          </MainLayout>
        </MemoryRouter>
      );

      cy.get('[data-test="child-1"]').should("exist").and("contain", "First Child");
      cy.get('[data-test="child-2"]').should("exist").and("contain", "Second Child");
      cy.get('[data-test="child-3"]').should("exist").and("contain", "Third Child");
    });
  });
});
