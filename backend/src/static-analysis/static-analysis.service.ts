import { Injectable } from "@nestjs/common";
import { MARKERS } from './constants/markers.constants';
import { Marker } from './interface/markers.interface';

@Injectable()
export class StaticAnalysisService {
  detectMarkers(fileContent: string): Marker[] {
    return MARKERS.filter((marker) => fileContent.includes(marker.marker));
  }
}
