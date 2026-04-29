import { test, expect } from "@playwright/test";
import { runSteps } from "passmark";
import { personas } from "../fixtures/personas";

/**
 * Self-referral suite — tests the 6-step /refer form for progression,
 * validation, and data preservation. Uses synthetic personas from
 * fixtures/personas.ts. NEVER clicks the final submit on Step 6.
 */

test.describe("Self-referral — /refer form validation and progression", () => {
  test.setTimeout(120_000);

  /**
   * The progress indicator is the user's primary wayfinding element.
   * If it doesn't render with all six steps visible, users can't gauge
   * how much effort the form requires — a critical drop-off risk.
   */
  test("Self-referral page loads with all six steps visible in the progress indicator", async ({ page }) => {
    await runSteps({
      page,
      userFlow: "Referral: progress indicator loads",
      steps: [
        { description: "Navigate to https://sorca.life/refer" },
      ],
      assertions: [
        {
          assertion:
            "The page displays a progress indicator, stepper, or step tracker " +
            "that shows six steps or stages in the referral process, making it " +
            "clear to the user how many steps the form contains",
        },
      ],
      test,
      expect,
    });
  });

  /**
   * Happy-path progression with a complete London persona. If this fails,
   * the entire referral funnel is broken.
   */
  test("Step 1 accepts a complete valid persona and progresses to Step 2", async ({ page }) => {
    const p = personas.londonStandard;
    await runSteps({
      page,
      userFlow: "Referral: step 1 happy path",
      steps: [
        { description: "Navigate to https://sorca.life/refer" },
        { description: `Type '${p.fullName}' into the full name field` },
        { description: `Type '${p.dob}' or select the date 15 June 1990 in the date of birth field` },
        { description: `Type '${p.email}' into the email field` },
        { description: `Type '${p.phone}' into the phone field` },
        { description: `Type '${p.addressLine1}' into the address line 1 field, '${p.city}' into the city field, and '${p.postcode}' into the postcode field` },
        { description: `Type '${p.emergencyContact.name}' into the emergency contact name field, '${p.emergencyContact.phone}' into the emergency contact phone field, and select or type '${p.emergencyContact.relationship}' for the relationship` },
        { description: "Click the 'Continue' or 'Next' button to progress to Step 2" },
      ],
      assertions: [
        {
          assertion:
            "The form has progressed past Step 1 to Step 2, indicated by " +
            "either a change in the step indicator, new form fields appearing, " +
            "or the URL/content changing to reflect the second step",
        },
      ],
      test,
      expect,
    });
  });

  /**
   * Email is a required field for clinical communications. The form must
   * block progression if it's missing.
   */
  test("Step 1 blocks progression when the email field is empty", async ({ page }) => {
    const p = personas.londonStandard;
    await runSteps({
      page,
      userFlow: "Referral: step 1 missing email",
      steps: [
        { description: "Navigate to https://sorca.life/refer" },
        { description: `Type '${p.fullName}' into the full name field` },
        { description: `Type '${p.dob}' or select the date 15 June 1990 in the date of birth field` },
        { description: "Leave the email field empty" },
        { description: `Type '${p.phone}' into the phone field` },
        { description: `Type '${p.addressLine1}' into the address line 1 field, '${p.city}' into the city field, and '${p.postcode}' into the postcode field` },
        { description: `Type '${p.emergencyContact.name}' into the emergency contact name, '${p.emergencyContact.phone}' into the emergency contact phone, and '${p.emergencyContact.relationship}' for relationship` },
        { description: "Click the 'Continue' or 'Next' button" },
      ],
      assertions: [
        {
          assertion:
            "The form did NOT progress to Step 2. Instead, it shows a " +
            "validation error or visual indicator that the email field is " +
            "required and must be filled in before continuing",
        },
      ],
      test,
      expect,
    });
  });

  /**
   * UK postcode validation is essential for NHS alignment — an invalid
   * postcode would break the therapist-matching flow downstream.
   */
  test("Step 1 blocks progression when the postcode field has invalid UK format", async ({ page }) => {
    const p = personas.londonStandard;
    await runSteps({
      page,
      userFlow: "Referral: step 1 invalid postcode",
      steps: [
        { description: "Navigate to https://sorca.life/refer" },
        { description: `Type '${p.fullName}' into the full name field` },
        { description: `Type '${p.dob}' or select the date 15 June 1990 in the date of birth field` },
        { description: `Type '${p.email}' into the email field` },
        { description: `Type '${p.phone}' into the phone field` },
        { description: `Type '${p.addressLine1}' into the address line 1 field, '${p.city}' into the city field, and type 'NOTAPOSTCODE' into the postcode field` },
        { description: `Type '${p.emergencyContact.name}' into the emergency contact name, '${p.emergencyContact.phone}' into the emergency contact phone, and '${p.emergencyContact.relationship}' for relationship` },
        { description: "Click the 'Continue' or 'Next' button" },
      ],
      assertions: [
        {
          assertion:
            "The form did NOT progress to Step 2. It shows a validation " +
            "error specifically related to the postcode field, indicating " +
            "that the entered value is not a valid UK postcode",
        },
      ],
      test,
      expect,
    });
  });

  /**
   * Sorca serves UK diaspora users whose names contain non-Latin characters.
   * The name field must accept Unicode without validation errors.
   */
  test("Step 1 accepts a name with non-Latin characters (Unicode persona)", async ({ page }) => {
    const p = personas.unicodeName;
    await runSteps({
      page,
      userFlow: "Referral: step 1 unicode name",
      steps: [
        { description: "Navigate to https://sorca.life/refer" },
        { description: `Type '${p.fullName}' into the full name field` },
        { description: `Type '${p.dob}' or select the date 31 December 1992 in the date of birth field` },
        { description: `Type '${p.email}' into the email field` },
        { description: `Type '${p.phone}' into the phone field` },
        { description: `Type '${p.addressLine1}' into the address line 1 field, '${p.city}' into the city field, and '${p.postcode}' into the postcode field` },
        { description: `Type '${p.emergencyContact.name}' into the emergency contact name, '${p.emergencyContact.phone}' into the emergency contact phone, and '${p.emergencyContact.relationship}' for relationship` },
        { description: "Click the 'Continue' or 'Next' button" },
      ],
      assertions: [
        {
          assertion:
            "The form accepted the non-Latin characters in the name field " +
            "('Tëst Üser María') without showing a validation error about " +
            "the name format, and either progressed to Step 2 or at minimum " +
            "did not reject the name itself",
        },
      ],
      test,
      expect,
    });
  });

  /**
   * Emergency contact is critical for a mental-health product. Omitting
   * the full emergency contact details should block progression.
   */
  test("Emergency contact section is required (phone alone is not enough)", async ({ page }) => {
    const p = personas.londonStandard;
    await runSteps({
      page,
      userFlow: "Referral: step 1 incomplete emergency contact",
      steps: [
        { description: "Navigate to https://sorca.life/refer" },
        { description: `Type '${p.fullName}' into the full name field` },
        { description: `Type '${p.dob}' or select the date 15 June 1990 in the date of birth field` },
        { description: `Type '${p.email}' into the email field` },
        { description: `Type '${p.phone}' into the phone field` },
        { description: `Type '${p.addressLine1}' into the address line 1 field, '${p.city}' into the city field, and '${p.postcode}' into the postcode field` },
        { description: "Leave the emergency contact name and relationship fields empty, but type '+44 7700 900002' into the emergency contact phone field only" },
        { description: "Click the 'Continue' or 'Next' button" },
      ],
      assertions: [
        {
          assertion:
            "The form did NOT progress to Step 2 because the emergency " +
            "contact information is incomplete — providing only a phone " +
            "number without the emergency contact name and relationship " +
            "should show a validation error",
        },
      ],
      test,
      expect,
    });
  });

  /**
   * Data preservation on back-navigation is essential for long forms.
   * Users who go back to correct a field should not lose all their input.
   */
  test("Form preserves data when navigating back from Step 2 to Step 1", async ({ page }) => {
    const p = personas.londonStandard;
    await runSteps({
      page,
      userFlow: "Referral: data preservation on back",
      steps: [
        { description: "Navigate to https://sorca.life/refer" },
        { description: `Type '${p.fullName}' into the full name field` },
        { description: `Type '${p.dob}' or select the date 15 June 1990 in the date of birth field` },
        { description: `Type '${p.email}' into the email field` },
        { description: `Type '${p.phone}' into the phone field` },
        { description: `Type '${p.addressLine1}' into the address line 1 field, '${p.city}' into the city field, and '${p.postcode}' into the postcode field` },
        { description: `Type '${p.emergencyContact.name}' into the emergency contact name, '${p.emergencyContact.phone}' into the emergency contact phone, and '${p.emergencyContact.relationship}' for relationship` },
        { description: "Click the 'Continue' or 'Next' button to go to Step 2, then click 'Back' or 'Previous' to return to Step 1" },
      ],
      assertions: [
        {
          assertion:
            "After navigating back to Step 1, the previously entered data " +
            "(full name, email, phone, address fields) is still present in " +
            "the form fields and has not been lost or cleared",
        },
      ],
      test,
      expect,
    });
  });

  /**
   * Optional fields (NHS number, address line 2) should not block form
   * progression. The minimum-fields persona deliberately omits them.
   */
  test("Optional fields (NHS number, address line 2) can be left blank without blocking", async ({ page }) => {
    const p = personas.minimumFields;
    await runSteps({
      page,
      userFlow: "Referral: step 1 minimum fields only",
      steps: [
        { description: "Navigate to https://sorca.life/refer" },
        { description: `Type '${p.fullName}' into the full name field` },
        { description: `Type '${p.dob}' or select the date 1 January 1985 in the date of birth field` },
        { description: `Type '${p.email}' into the email field` },
        { description: `Type '${p.phone}' into the phone field` },
        { description: "Leave the NHS number field and address line 2 field empty" },
        { description: `Type '${p.addressLine1}' into the address line 1 field, '${p.city}' into the city field, and '${p.postcode}' into the postcode field` },
        { description: `Type '${p.emergencyContact.name}' into the emergency contact name, '${p.emergencyContact.phone}' into the emergency contact phone, and '${p.emergencyContact.relationship}' for relationship. Then click the 'Continue' or 'Next' button.` },
      ],
      assertions: [
        {
          assertion:
            "The form progressed past Step 1 without requiring the NHS " +
            "number or address line 2 fields — leaving optional fields " +
            "blank did not trigger validation errors or block progression",
        },
      ],
      test,
      expect,
    });
  });

  /**
   * The form must set expectations — completing it does not guarantee a
   * therapy slot. This is a clinical safety and legal requirement.
   */
  test("The form clearly communicates that completion does not guarantee a therapy slot", async ({ page }) => {
    await runSteps({
      page,
      userFlow: "Referral: no guarantee disclaimer",
      steps: [
        { description: "Navigate to https://sorca.life/refer" },
        { description: "Scroll through the entire page to read all visible text and disclaimers" },
      ],
      assertions: [
        {
          assertion:
            "The page communicates, either through a disclaimer, note, or " +
            "informational text, that completing the referral form does not " +
            "guarantee a therapy slot, appointment, or immediate access to " +
            "services. The expectation-setting language may appear as a " +
            "banner, footnote, or inline text",
        },
      ],
      test,
      expect,
    });
  });
});
