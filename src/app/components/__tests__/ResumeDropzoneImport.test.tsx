jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: jest.fn() }),
}));

jest.mock("../../lib/parse-resume-from-pdf", () => ({
  parseResumeFromPdf: jest.fn(async () => ({
    success: true,
    textItems: [],
    parseQuality: 90,
    resume: {
      profile: {
        name: "Love Katoch",
        email: "love@example.com",
        phone: "",
        url: "",
        summary: "Product manager",
        location: "NYC, NY",
      },
      workExperiences: [
        {
          company: "Acme",
          jobTitle: "Product Manager",
          date: "2020",
          descriptions: ["Led roadmap"],
        },
      ],
      educations: [],
      projects: [],
      skills: { descriptions: ["Product Management"] },
      custom: { descriptions: [] },
    },
  })),
}));

import { render, fireEvent, waitFor, act } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import resumeReducer from "lib/redux/resumeSlice";
import settingsReducer from "lib/redux/settingsSlice";
import { ResumeDropzone } from "components/ResumeDropzone";

URL.revokeObjectURL = jest.fn();
URL.createObjectURL = jest.fn(() => "blob:mock-url");

test("first-time PDF import enables parsed resume sections in settings", async () => {
  localStorage.clear();
  const store = configureStore({
    reducer: { resume: resumeReducer, settings: settingsReducer },
  });
  const { container } = render(
    <Provider store={store}>
      <ResumeDropzone onFileUrlChange={jest.fn()} />
    </Provider>
  );

  const file = new File(["dummy"], "resume.pdf", { type: "application/pdf" });
  const input = container.querySelector('input[type="file"]')!;
  await act(async () => {
    fireEvent.change(input, { target: { files: [file] } });
  });

  const importBtn = container.querySelector(
    'button[aria-label="Import and continue"]'
  ) as HTMLButtonElement;
  await act(async () => {
    fireEvent.click(importBtn);
  });

  await waitFor(() => {
    expect(store.getState().settings.formToShow.workExperiences).toBe(true);
    expect(store.getState().settings.formToShow.skills).toBe(true);
  });
  expect(store.getState().resume.profile.name).toBe("Love Katoch");
});
