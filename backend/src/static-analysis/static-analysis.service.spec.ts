import { StaticAnalysisService } from "./static-analysis.service";

// static analysis tests
describe('StaticAnalysisService', () => {
  let service: StaticAnalysisService;

  beforeEach(() => {
    service = new StaticAnalysisService();
  });

  // check if the detectMarkers function works as intended
  it('detects markers', () => {
    const fileContent = `model.fit()`;

    const result = service.detectMarkers(fileContent);

    expect(result).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ marker: 'fit(' }),
      ]),
    );
  });
});
