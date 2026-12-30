from enum import Enum




class CheckpointType(str, Enum):
    AIRPORT         = "AIRPORT"
    BORDER_POST     = "BORDER_POST"
    POLICE_POST     = "POLICE_POST"
    IMMIGRATION     = "IMMIGRATION"
    HOTEL           = "HOTEL"
    RAILWAY         = "RAILWAY"
    TOLL            = "TOLL"

class JourneyStatus(str, Enum):
    ACTIVE    = "ACTIVE"
    COMPLETED = "COMPLETED"
    OVERDUE   = "OVERDUE"
    FLAGGED   = "FLAGGED"


class PermitType(str, Enum):
    ILP             = "ILP"
    RAP             = "RAP"
    TOURIST_VISA    = "TOURIST_VISA"
    RESEARCH_PERMIT = "RESEARCH_PERMIT"


class EventStatus(str, Enum):
    NORMAL   = "NORMAL"
    FLAGGED  = "FLAGGED"
    DETAINED = "DETAINED"
    CLEARED  = "CLEARED"
 
 
class IncidentType(str, Enum):
    DOCUMENT_ISSUE  = "DOCUMENT_ISSUE"
    RESTRICTED_ZONE = "RESTRICTED_ZONE"
    BEHAVIOR        = "BEHAVIOR"
    CONTRABAND      = "CONTRABAND"
    OVERSTAY        = "OVERSTAY"
    PERMIT_EXPIRED  = "PERMIT_EXPIRED"
 
 
class IncidentSeverity(str, Enum):
    LOW      = "LOW"
    MEDIUM   = "MEDIUM"
    HIGH     = "HIGH"
    CRITICAL = "CRITICAL"
 
 
class AlertType(str, Enum):
    OVERDUE           = "OVERDUE"
    MISSING           = "MISSING"
    HIGH_RISK         = "HIGH_RISK"
    INCIDENT_REPORTED = "INCIDENT_REPORTED"
    PERMIT_EXPIRED    = "PERMIT_EXPIRED"
    ZONE_VIOLATION    = "ZONE_VIOLATION"
 
 
class AlertSeverity(str, Enum):
    INFO     = "INFO"
    WARNING  = "WARNING"
    CRITICAL = "CRITICAL"